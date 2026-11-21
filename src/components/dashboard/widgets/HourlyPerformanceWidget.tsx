'use client'

import { memo } from 'react'
import { Bar, BarChart, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { Clock4 } from 'lucide-react'
import { formatUnit, axisUnit } from '@/lib/utils'
import { t } from '@/i18n'
import type { BucketPoint } from '@/lib/dashboard/types'
import { useDashboardData } from '../DashboardDataContext'
import { WidgetShell, WidgetEmpty, useChartColors, makeTooltipStyle, useMounted, ChartSkeleton } from './shared'

// Net P&L per hour of day, bucketed by entry time in the user's timezone (see
// buildWidgetData → timePerformance). Bars are coloured by sign so the best and
// worst trading hours read at a glance; the tooltip adds trade count + win rate.
function HourlyPerformanceWidget() {
  const { data, currency, unit, editing } = useDashboardData()
  const CHART = useChartColors()
  const mounted = useMounted()
  const series: BucketPoint[] = data.timePerformance

  function HourTooltip({ active, payload }: { active?: boolean; payload?: { payload: BucketPoint }[] }) {
    if (!active || !payload?.length) return null
    const p = payload[0].payload
    return (
      <div style={makeTooltipStyle(CHART)}>
        <div className="font-medium mb-1">{p.bucket}</div>
        <div className={p.pnl >= 0 ? 'text-profit' : 'text-loss'}>
          {t('dashboard.seriesNetPnl')}: {formatUnit(p.pnl, unit, currency)}
        </div>
        <div className="text-muted-foreground">
          {t('dashboard.seriesTrades')}: {p.trades}
        </div>
        <div className="text-muted-foreground">
          {t('dashboard.seriesWinRate')}: {p.winRate.toFixed(1)}%
        </div>
      </div>
    )
  }

  return (
    <WidgetShell
      title={t('dashboard.widgets.hourly-performance.label')}
      icon={<Clock4 className="w-3.5 h-3.5 text-muted-foreground" />}
      className="h-full min-h-[20rem]"
      bodyClassName="flex flex-col px-2 pb-2"
    >
      {series.length === 0 ? (
        <WidgetEmpty label={t('dashboard.noData')} />
      ) : (
        <div className="flex-1 min-h-0">
          {!mounted ? (
            <ChartSkeleton />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis
                  dataKey="bucket"
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={8}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: CHART.axis }}
                  tickFormatter={(v) => axisUnit(v, unit)}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                />
                <ReferenceLine y={0} stroke={CHART.axis} strokeOpacity={0.3} />
                <Tooltip
                  cursor={{ fill: CHART.grid, fillOpacity: 0.4 }}
                  content={<HourTooltip />}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="pnl"
                  radius={[2, 2, 0, 0]}
                  isAnimationActive={!editing}
                  animationDuration={650}
                  maxBarSize={28}
                >
                  {series.map((d, i) => (
                    <Cell key={i} fill={d.pnl >= 0 ? CHART.profit : CHART.loss} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      )}
    </WidgetShell>
  )
}

export default memo(HourlyPerformanceWidget)
