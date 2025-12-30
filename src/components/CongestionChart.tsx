import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'

type CongestionChartProps = {
  data: {
    time: string
    t1In: number
    t1Out: number
    t2In: number
    t2Out: number
  }[]
}

const CongestionChart = ({ data }: CongestionChartProps) => {
  if (!data || data.length === 0) {
    return null
  }

  return (
    <div style={{ width: '100%', height: 360 }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 20, right: 24, left: 0, bottom: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="time"
            tick={{ fontSize: 11 }}
            tickMargin={8}
            label={{
              value: '시간대',
              position: 'insideBottom',
              offset: -2,
              fontSize: 12,
            }}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickMargin={8}
            label={{
              value: '예상 승객 수(명)',
              angle: -90,
              position: 'insideLeft',
              offset: 10,
              fontSize: 12,
            }}
          />
          <Tooltip
            formatter={(value: number) =>
              new Intl.NumberFormat('ko-KR').format(value)
            }
            labelFormatter={(label) => `${label} 시`}
          />
          <Legend
            verticalAlign="top"
            height={32}
            wrapperStyle={{ fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="t1In"
            name="T1 입국 합계"
            stroke="#2563eb"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="t1Out"
            name="T1 출국 합계"
            stroke="#f97316"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="t2In"
            name="T2 입국 합계"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
          <Line
            type="monotone"
            dataKey="t2Out"
            name="T2 출국 합계"
            stroke="#ef4444"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export default CongestionChart


