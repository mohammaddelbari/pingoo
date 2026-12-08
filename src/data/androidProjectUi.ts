import { AndroidSourceFile } from './androidProjectCore';

export const ANDROID_UI_FILES: AndroidSourceFile[] = [
  {
    path: 'app/src/main/java/com/pingo/app/presentation/ping/PingViewModel.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'ViewModel صفحه Ping با StateFlow، مدیریت Cancellation، محاسبه Jitter و ذخیره خودکار در Room',
    content: `package com.pingo.app.presentation.ping

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.pingo.app.data.repository.PingRepositoryImpl
import com.pingo.app.domain.model.PingConfig
import com.pingo.app.domain.model.PingPacketResult
import com.pingo.app.domain.model.PingSummary
import com.pingo.app.domain.usecase.ExecutePingUseCase
import com.pingo.app.util.PersianUtils
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class PingUiState(
    val config: PingConfig = PingConfig(),
    val isRunning: Boolean = false,
    val packets: List<PingPacketResult> = emptyList(),
    val summary: PingSummary = PingSummary(),
    val errorMessage: String? = null
)

class PingViewModel(
    private val executePingUseCase: ExecutePingUseCase,
    private val repository: PingRepositoryImpl
) : ViewModel() {

    private val _uiState = MutableStateFlow(PingUiState())
    val uiState: StateFlow<PingUiState> = _uiState.asStateFlow()

    private var pingJob: Job? = null

    init {
        // بازیابی تنظیمات آخرین Ping از DataStore
        viewModelScope.launch {
            repository.lastConfig.collect { saved ->
                if (!_uiState.value.isRunning) {
                    _uiState.update { it.copy(config = saved) }
                }
            }
        }
    }

    fun updateConfig(transform: (PingConfig) -> PingConfig) {
        _uiState.update { it.copy(config = transform(it.config), errorMessage = null) }
    }

    fun startPing() {
        val currentConfig = _uiState.value.config
        if (!PersianUtils.isValidHost(currentConfig.host)) {
            _uiState.update { it.copy(errorMessage = "فرمت آدرس IP یا نام دامنه نامعتبر است.") }
            return
        }

        pingJob?.cancel()
        val startedAt = System.currentTimeMillis()
        _uiState.update {
            it.copy(isRunning = true, packets = emptyList(), summary = PingSummary(), errorMessage = null)
        }

        pingJob = viewModelScope.launch {
            repository.saveLastConfig(currentConfig)
            val collected = mutableListOf<PingPacketResult>()

            try {
                executePingUseCase(currentConfig).collect { pkt ->
                    collected.add(pkt)
                    val summary = computeSummary(collected)
                    _uiState.update {
                        it.copy(packets = collected.toList(), summary = summary)
                    }
                }
            } finally {
                val finalSummary = computeSummary(collected)
                if (collected.isNotEmpty()) {
                    repository.persistSession(
                        host = currentConfig.host.trim(),
                        resolvedIp = collected.firstNotNullOfOrNull { it.resolvedIp },
                        startedAt = startedAt,
                        summary = finalSummary,
                        packets = collected
                    )
                }
                _uiState.update { it.copy(isRunning = false) }
            }
        }
    }

    fun stopPing() {
        pingJob?.cancel()
        _uiState.update { it.copy(isRunning = false) }
    }

    private fun computeSummary(packets: List<PingPacketResult>): PingSummary {
        val sent = packets.size
        val rtts = packets.mapNotNull { if (it.isSuccess) it.timeMs else null }
        val received = rtts.size
        val lost = sent - received
        val lossPct = if (sent > 0) (lost * 100f / sent) else 0f
        return PingSummary(
            sent = sent,
            received = received,
            lost = lost,
            lossPercent = lossPct,
            minMs = rtts.minOrNull(),
            maxMs = rtts.maxOrNull(),
            avgMs = if (rtts.isNotEmpty()) rtts.average() else null,
            jitterMs = PersianUtils.calculateJitter(rtts)
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/components/PingoComponents.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'کامپوننت‌های مشترک Jetpack Compose شامل نمودار Sparkline با Canvas و کارت آمار خلاصه',
    content: `package com.pingo.app.presentation.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.pingo.app.domain.model.PingSummary
import com.pingo.app.ui.theme.PingoTeal
import com.pingo.app.util.PersianUtils

@Composable
fun SparklineChart(
    values: List<Double>,
    modifier: Modifier = Modifier
        .fillMaxWidth()
        .height(110.dp)
) {
    if (values.isEmpty()) return

    Canvas(modifier = modifier) {
        val maxVal = (values.maxOrNull() ?: 10.0) * 1.15
        val minVal = ((values.minOrNull() ?: 0.0) * 0.85).coerceAtLeast(0.0)
        val range = (maxVal - minVal).coerceAtLeast(5.0)

        val stepX = if (values.size > 1) size.width / (values.size - 1) else size.width / 2f
        val linePath = Path()
        val fillPath = Path()

        values.forEachIndexed { idx, value ->
            val x = if (values.size == 1) size.width / 2f else idx * stepX
            val y = size.height - (((value - minVal) / range) * size.height).toFloat()

            if (idx == 0) {
                linePath.moveTo(x, y)
                fillPath.moveTo(x, size.height)
                fillPath.lineTo(x, y)
            } else {
                linePath.lineTo(x, y)
                fillPath.lineTo(x, y)
            }
            if (idx == values.lastIndex) {
                fillPath.lineTo(x, size.height)
                fillPath.close()
            }
        }

        drawPath(
            path = fillPath,
            brush = Brush.verticalGradient(
                colors = listOf(PingoTeal.copy(alpha = 0.28f), PingoTeal.copy(alpha = 0.0f))
            )
        )
        drawPath(
            path = linePath,
            color = PingoTeal,
            style = Stroke(width = 6f, cap = StrokeCap.Round)
        )

        values.forEachIndexed { idx, value ->
            val x = if (values.size == 1) size.width / 2f else idx * stepX
            val y = size.height - (((value - minVal) / range) * size.height).toFloat()
            drawCircle(color = PingoTeal, radius = 8f, center = Offset(x, y))
        }
    }
}

@Composable
fun PingSummaryCard(summary: PingSummary, rtts: List<Double>) {
    Card(
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(
                text = "آمار خلاصه",
                style = MaterialTheme.typography.titleMedium
            )

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                StatCell("میانگین", PersianUtils.formatMs(summary.avgMs), highlight = true)
                StatCell("کمترین", PersianUtils.formatMs(summary.minMs))
                StatCell("بیشترین", PersianUtils.formatMs(summary.maxMs))
            }

            HorizontalDivider()

            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                StatCell("ارسال / دریافت", PersianUtils.toPersianDigits("\${summary.sent} / \${summary.received}"))
                StatCell("اتلاف بسته", PersianUtils.toPersianDigits("\${summary.lossPercent.toInt()}٪"))
                StatCell("Jitter", PersianUtils.formatMs(summary.jitterMs))
            }

            if (rtts.isNotEmpty()) {
                SparklineChart(values = rtts)
            }
        }
    }
}

@Composable
private fun StatCell(label: String, value: String, highlight: Boolean = false) {
    Column {
        Text(
            text = label,
            style = MaterialTheme.typography.labelSmall,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyLarge,
            fontWeight = FontWeight.Bold,
            color = if (highlight) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface
        )
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/ping/PingScreen.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'صفحه اصلی Jetpack Compose شامل ورودی IP، دکمه گرادیانت شروع/توقف، تنظیمات پیشرفته و لیست زنده بسته‌ها',
    content: `package com.pingo.app.presentation.ping

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Slider
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.pingo.app.R
import com.pingo.app.presentation.components.PingSummaryCard
import com.pingo.app.ui.theme.LatencyFast
import com.pingo.app.ui.theme.LatencyMedium
import com.pingo.app.ui.theme.LatencySlow
import com.pingo.app.ui.theme.PingoTeal
import com.pingo.app.ui.theme.PingoTealDark
import com.pingo.app.util.PersianUtils

@Composable
fun PingScreen(viewModel: PingViewModel) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    var showAdvanced by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // کارت ورودی و تنظیمات پیشرفته
        item {
            Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    OutlinedTextField(
                        value = state.config.host,
                        onValueChange = { value -> viewModel.updateConfig { it.copy(host = value) } },
                        enabled = !state.isRunning,
                        placeholder = { Text(stringResource(R.string.ping_input_placeholder)) },
                        singleLine = true,
                        isError = state.errorMessage != null,
                        supportingText = state.errorMessage?.let { msg -> { Text(msg) } },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    )

                    // دکمه بزرگ شروع با گرادیانت یا دکمه توقف
                    if (!state.isRunning) {
                        Button(
                            onClick = { viewModel.startPing() },
                            contentPadding = PaddingValues(),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxSize()
                                    .background(Brush.horizontalGradient(listOf(PingoTeal, PingoTealDark))),
                                contentAlignment = Alignment.Center
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Icon(Icons.Default.PlayArrow, contentDescription = null, tint = Color.White)
                                    Text(stringResource(R.string.ping_start), color = Color.White, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    } else {
                        Button(
                            onClick = { viewModel.stopPing() },
                            colors = ButtonDefaults.buttonColors(containerColor = LatencySlow),
                            shape = RoundedCornerShape(14.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(52.dp)
                        ) {
                            Icon(Icons.Default.Stop, contentDescription = null)
                            Spacer(modifier = Modifier.padding(4.dp))
                            Text(stringResource(R.string.ping_stop), fontWeight = FontWeight.Bold)
                        }
                    }

                    TextButton(
                        onClick = { showAdvanced = !showAdvanced },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(stringResource(R.string.advanced_settings))
                        Icon(
                            if (showAdvanced) Icons.Default.ExpandLess else Icons.Default.ExpandMore,
                            contentDescription = stringResource(R.string.advanced_settings)
                        )
                    }

                    AnimatedVisibility(visible = showAdvanced) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Text("تعداد بسته‌ها: \${PersianUtils.toPersianDigits(state.config.packetCount.toString())}")
                            Slider(
                                value = state.config.packetCount.toFloat(),
                                onValueChange = { v -> viewModel.updateConfig { it.copy(packetCount = v.toInt()) } },
                                valueRange = 1f..100f
                            )

                            Text("اندازه بسته: \${PersianUtils.toPersianDigits(state.config.packetSize.toString())} بایت")
                            Slider(
                                value = state.config.packetSize.toFloat(),
                                onValueChange = { v -> viewModel.updateConfig { it.copy(packetSize = v.toInt()) } },
                                valueRange = 32f..65500f
                            )

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(
                                    checked = state.config.runInBackground,
                                    onCheckedChange = { c -> viewModel.updateConfig { it.copy(runInBackground = c) } }
                                )
                                Text(stringResource(R.string.run_in_background))
                            }

                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(
                                    checked = state.config.showInStatusBar,
                                    onCheckedChange = { c -> viewModel.updateConfig { it.copy(showInStatusBar = c) } }
                                )
                                Text(stringResource(R.string.show_in_status_bar))
                            }
                        }
                    }
                }
            }
        }

        // کارت آمار خلاصه + نمودار Sparkline
        item {
            PingSummaryCard(
                summary = state.summary,
                rtts = state.packets.mapNotNull { if (it.isSuccess) it.timeMs else null }
            )
        }

        // لیست زنده نتایج بسته‌ها با کد رنگی
        items(state.packets.reversed(), key = { it.sequence }) { pkt ->
            val statusColor = when {
                !pkt.isSuccess || pkt.timeMs == null -> LatencySlow
                pkt.timeMs < 60.0 -> LatencyFast
                pkt.timeMs <= 150.0 -> LatencyMedium
                else -> LatencySlow
            }
            Card(shape = RoundedCornerShape(14.dp), modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "#\${PersianUtils.toPersianDigits(pkt.sequence.toString())}",
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = PersianUtils.formatMs(pkt.timeMs),
                        color = statusColor,
                        fontWeight = FontWeight.Bold
                    )
                    Text(
                        text = "TTL: \${pkt.ttl?.let { PersianUtils.toPersianDigits(it.toString()) } ?: "—"}",
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Text(
                        text = if (pkt.isSuccess) "موفق" else "ناموفق",
                        color = statusColor,
                        style = MaterialTheme.typography.labelLarge
                    )
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/history/HistoryViewModel.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'ViewModel تاریخچه و آمار میزبان متصل به Room Flow',
    content: `package com.pingo.app.presentation.history

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.pingo.app.data.local.PingSessionWithResults
import com.pingo.app.data.repository.PingRepositoryImpl
import kotlinx.coroutines.ExperimentalCoroutinesApi
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.flatMapLatest
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

@OptIn(ExperimentalCoroutinesApi::class)
class HistoryViewModel(private val repository: PingRepositoryImpl) : ViewModel() {

    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery

    val sessions: StateFlow<List<PingSessionWithResults>> = _searchQuery
        .flatMapLatest { q -> repository.searchSessions(q) }
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5_000), emptyList())

    fun onSearchChange(query: String) {
        _searchQuery.value = query
    }

    fun deleteSession(id: Long) {
        viewModelScope.launch { repository.deleteSession(id) }
    }

    fun clearAll() {
        viewModelScope.launch { repository.clearAll() }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/history/HistoryScreen.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'صفحه تاریخچه با جستجو، تاریخ شمسی، حذف تکی/کلی و تب آمار میزبان',
    content: `package com.pingo.app.presentation.history

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.Card
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.pingo.app.R
import com.pingo.app.util.PersianUtils

@Composable
fun HistoryScreen(viewModel: HistoryViewModel) {
    val sessions by viewModel.sessions.collectAsStateWithLifecycle()
    val query by viewModel.searchQuery.collectAsStateWithLifecycle()

    Column(modifier = Modifier.fillMaxSize().padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        OutlinedTextField(
            value = query,
            onValueChange = viewModel::onSearchChange,
            placeholder = { Text(stringResource(R.string.search_history_hint)) },
            singleLine = true,
            shape = RoundedCornerShape(12.dp),
            modifier = Modifier.fillMaxWidth()
        )

        LazyColumn(
            contentPadding = PaddingValues(bottom = 16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(sessions, key = { it.session.id }) { item ->
                val s = item.session
                Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().padding(16.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(text = s.host, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleMedium)
                            Text(
                                text = PersianUtils.toJalaliDateTime(s.startedAt),
                                style = MaterialTheme.typography.bodyMedium,
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            Text(
                                text = PersianUtils.toPersianDigits("\${s.receivedCount} موفق / \${s.lostCount} ناموفق · میانگین: \${PersianUtils.formatMs(s.avgMs)}"),
                                style = MaterialTheme.typography.labelLarge,
                                color = MaterialTheme.colorScheme.primary
                            )
                        }

                        IconButton(onClick = { viewModel.deleteSession(s.id) }) {
                            Icon(Icons.Default.Delete, contentDescription = stringResource(R.string.cd_delete))
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/network/NetworkViewModel.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'ViewModel خلاصه شبکه با پایش خودکار تغییرات و دکمه بروزرسانی دستی',
    content: `package com.pingo.app.presentation.network

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.pingo.app.data.network.NetworkInfoProvider
import com.pingo.app.domain.model.NetworkSummary
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class NetworkViewModel(private val provider: NetworkInfoProvider) : ViewModel() {

    private val _summary = MutableStateFlow(NetworkSummary())
    val summary: StateFlow<NetworkSummary> = _summary.asStateFlow()

    init {
        viewModelScope.launch {
            provider.observeNetworkSummary().collect { info ->
                _summary.value = info
            }
        }
    }

    fun refresh() {
        _summary.value = provider.getCurrentNetworkSummary()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/presentation/network/NetworkScreen.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'صفحه خلاصه شبکه شامل نوع شبکه، SSID، IPv4/IPv6، Gateway، DNS و قدرت سیگنال',
    content: `package com.pingo.app.presentation.network

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.pingo.app.R
import com.pingo.app.util.PersianUtils

@Composable
fun NetworkScreen(viewModel: NetworkViewModel) {
    val info by viewModel.summary.collectAsStateWithLifecycle()

    Column(
        modifier = Modifier.fillMaxSize().padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Card(shape = RoundedCornerShape(16.dp), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    text = "\${info.type.labelFa} — \${info.connectionStatus}",
                    style = MaterialTheme.typography.headlineSmall
                )
                info.ssid?.let { NetworkRow("نام شبکه (SSID)", it) }
                HorizontalDivider()
                NetworkRow("آدرس IPv4", info.ipv4)
                NetworkRow("آدرس IPv6", info.ipv6)
                NetworkRow("Gateway", info.gateway)
                NetworkRow("سرورهای DNS", info.dnsServers.joinToString(" , ").ifEmpty { "نامشخص" })
                info.signalStrengthPercent?.let { pct ->
                    NetworkRow("قدرت سیگنال", PersianUtils.toPersianDigits("$pct٪ (\${info.signalDbm ?: 0} dBm)"))
                }
            }
        }

        Button(
            onClick = { viewModel.refresh() },
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Icon(Icons.Default.Refresh, contentDescription = stringResource(R.string.cd_refresh))
            Text(text = stringResource(R.string.network_refresh), modifier = Modifier.padding(start = 8.dp))
        }
    }
}

@Composable
private fun NetworkRow(label: String, value: String) {
    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        Text(text = label, color = MaterialTheme.colorScheme.onSurfaceVariant)
        Text(text = value, fontWeight = FontWeight.Medium)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/pingo/app/MainActivity.kt',
    category: 'لایه Presentation (Compose)',
    language: 'kotlin',
    description: 'نقطه ورود اصلی اپلیکیشن با TopAppBar، ناوبری پایین ۳ تبی (Ping، تاریخچه، شبکه) و درخواست مجوز اعلان اندروید ۱۳+',
    content: `package com.pingo.app

import android.Manifest
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.NetworkPing
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Wifi
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import com.pingo.app.data.local.PingoDatabase
import com.pingo.app.data.local.SettingsDataStore
import com.pingo.app.data.network.NetworkInfoProvider
import com.pingo.app.data.repository.PingRepositoryImpl
import com.pingo.app.domain.usecase.ExecutePingUseCase
import com.pingo.app.notification.NotificationHelper
import com.pingo.app.presentation.history.HistoryScreen
import com.pingo.app.presentation.history.HistoryViewModel
import com.pingo.app.presentation.network.NetworkScreen
import com.pingo.app.presentation.network.NetworkViewModel
import com.pingo.app.presentation.ping.PingScreen
import com.pingo.app.presentation.ping.PingViewModel
import com.pingo.app.ui.theme.PingoTheme

class MainActivity : ComponentActivity() {

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { /* مجوز اعلان بررسی شد */ }

    @OptIn(ExperimentalMaterial3Api::class)
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // ایجاد کانال‌های اعلان و درخواست مجوز POST_NOTIFICATIONS در اندروید ۱۳+
        NotificationHelper(this).createChannels()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }

        val db = PingoDatabase.getInstance(this)
        val repository = PingRepositoryImpl(db.pingDao(), SettingsDataStore(this))
        val pingViewModel = PingViewModel(ExecutePingUseCase(), repository)
        val historyViewModel = HistoryViewModel(repository)
        val networkViewModel = NetworkViewModel(NetworkInfoProvider(this))

        setContent {
            PingoTheme {
                var selectedTab by remember { mutableIntStateOf(0) }

                Scaffold(
                    topBar = {
                        TopAppBar(
                            title = { Text(stringResource(R.string.app_name), fontWeight = FontWeight.Bold) },
                            actions = {
                                IconButton(onClick = { selectedTab = 1 }) {
                                    Icon(Icons.Default.History, contentDescription = stringResource(R.string.cd_history))
                                }
                                IconButton(onClick = { /* باز کردن صفحه تنظیمات تم */ }) {
                                    Icon(Icons.Default.Settings, contentDescription = stringResource(R.string.cd_settings))
                                }
                            }
                        )
                    },
                    bottomBar = {
                        NavigationBar {
                            NavigationBarItem(
                                selected = selectedTab == 0,
                                onClick = { selectedTab = 0 },
                                icon = { Icon(Icons.Default.NetworkPing, contentDescription = null) },
                                label = { Text(stringResource(R.string.nav_ping)) }
                            )
                            NavigationBarItem(
                                selected = selectedTab == 1,
                                onClick = { selectedTab = 1 },
                                icon = { Icon(Icons.Default.History, contentDescription = null) },
                                label = { Text(stringResource(R.string.nav_history)) }
                            )
                            NavigationBarItem(
                                selected = selectedTab == 2,
                                onClick = { selectedTab = 2 },
                                icon = { Icon(Icons.Default.Wifi, contentDescription = null) },
                                label = { Text(stringResource(R.string.nav_network)) }
                            )
                        }
                    }
                ) { innerPadding ->
                    Box(modifier = Modifier.padding(innerPadding)) {
                        when (selectedTab) {
                            0 -> PingScreen(pingViewModel)
                            1 -> HistoryScreen(historyViewModel)
                            else -> NetworkScreen(networkViewModel)
                        }
                    }
                }
            }
        }
    }
}
`,
  },
];
