import { useEffect, useState } from 'react'
import './App.css'
import CongestionChart from './components/CongestionChart'

function App() {
  // 환경 변수 가져오기
  const baseUrl = import.meta.env.VITE_BASE_URL
  const apiKey = import.meta.env.VITE_API_KEY

  // API 응답 데이터를 화면에 보여주기 위한 상태
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 인천공항 혼잡도 데이터 가져오기 함수
  const fetchAirportCongestionData = async (
    selectdate: string = '0', // '0': 오늘, '1': 내일
    numOfRows: string = '100',
    pageNo: string = '1'
  ): Promise<void> => {
    if (!baseUrl || !apiKey) {
      console.error('환경 변수가 설정되지 않았습니다.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // API 엔드포인트와 파라미터 구성
      const endpoint = `${baseUrl}/getPassgrAnncmt`
      const params = new URLSearchParams({
        serviceKey: apiKey,
        selectdate: selectdate,
        type: 'json', // JSON 형식으로 응답 받기
        numOfRows: numOfRows,
        pageNo: pageNo
      })

      const url = `${endpoint}?${params.toString()}`
      console.log('API 요청 URL:', url)

      const response = await fetch(url)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      console.log('원본 응답 데이터:', data)

      // 공공데이터포털 공통 형태 대응 (response/body/items/item 또는 response/body/items)
      const body = (data.response || data).body || data.body
      const itemsContainer = body?.items || data.items
      const rawItems = itemsContainer?.item || itemsContainer
      let list: any[] = []

      if (Array.isArray(rawItems)) {
        list = rawItems
      } else if (rawItems) {
        list = [rawItems]
      } else {
        console.warn('item 필드가 없거나 비어 있습니다.', { body })
      }

      console.log('혼잡도 데이터 항목 개수:', list.length)
      setItems(list)
    } catch (error) {
      console.error('API 호출 실패:', error)
      setError(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // 컴포넌트 마운트 시 환경 변수 확인
    console.log('Base URL:', baseUrl)
    console.log('API Key:', apiKey ? '설정됨' : '설정되지 않음')
    
    // 컴포넌트 마운트 시 오늘 날짜 데이터 자동으로 가져오기 (선택사항)
    // fetchAirportCongestionData('0', '100', '1')
  }, [])

  const chartData = items.map((item) => {
    const record = item as Record<string, string>

    const time = record.atime || ''
    const t1In = Number(record.t1egsum1 || 0)
    const t1Out = Number(record.t1dgsum1 || 0)
    const t2In = Number(record.t2egsum1 || 0)
    const t2Out = Number(record.t2dgsum2 || 0)

    return {
      time,
      t1In,
      t1Out,
      t2In,
      t2Out,
    }
  })

  const topSlots = chartData
    .map((d) => ({
      ...d,
      total: d.t1In + d.t1Out + d.t2In + d.t2Out,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)

  return (
    <div className="page-root">
      <div className="page-inner">
        {/* 헤더 영역 */}
        <header style={{ textAlign: 'center', marginBottom: '32px' }}>
          <h1 className="page-header-title">인천공항 혼잡도 데이터</h1>
          <p className="page-header-subtitle">
            시간대별 예상 승객 수를 확인해서 혼잡한 시간대를 피할 수 있어요.
          </p>
        </header>

        {/* 액션 버튼 영역 */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            marginBottom: '12px'
          }}
        >
          <button
            onClick={() => fetchAirportCongestionData('0', '100', '1')}
            style={{
              padding: '12px 28px',
              fontSize: '15px',
              fontWeight: 600,
              borderRadius: '999px',
              border: 'none',
              cursor: 'pointer',
              background:
                'linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #1d9bf0 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px rgba(37, 99, 235, 0.35)'
            }}
          >
            오늘 데이터 가져오기
          </button>
          <button
            onClick={() => fetchAirportCongestionData('1', '100', '1')}
            style={{
              padding: '12px 28px',
              fontSize: '15px',
              fontWeight: 600,
              borderRadius: '999px',
              border: '1px solid #d1d5db',
              cursor: 'pointer',
              backgroundColor: '#ffffff',
              color: '#111827',
              boxShadow: '0 8px 18px rgba(15,23,42,0.08)'
            }}
          >
            내일 데이터 가져오기
          </button>
        </div>
        <p
          style={{
            textAlign: 'center',
            marginBottom: '24px',
            fontSize: '13px',
            color: '#9ca3af'
          }}
        >
          데이터가 보이지 않으면 개발자 도구의 콘솔 탭에서 응답 내용을 먼저 확인해 주세요.
        </p>

        {/* 로딩 / 에러 상태 표시 */}
        {loading && (
          <p
            style={{
              textAlign: 'center',
              marginBottom: '12px',
              color: '#2563eb',
              fontWeight: 500
            }}
          >
            데이터를 가져오는 중입니다...
          </p>
        )}
        {error && (
          <p
            style={{
              textAlign: 'center',
              marginBottom: '12px',
              color: '#dc2626',
              fontWeight: 500
            }}
          >
            오류가 발생했습니다: {error}
          </p>
        )}

        {/* 혼잡도 시각화 영역 (차트 + 요약 패널 2열 레이아웃) */}
        <div className="visual-layout">
          <div>
            {!loading && !error && items.length === 0 && (
              <p
                style={{
                  textAlign: 'center',
                  fontSize: '14px',
                  color: '#9ca3af',
                }}
              >
                아직 불러온 데이터가 없습니다. 위 버튼을 눌러 데이터를 가져와 보세요.
              </p>
            )}

            {items.length > 0 && <CongestionChart data={chartData} />}
          </div>

          <aside className="summary-panel">
            <h2 className="summary-title">혼잡 시간대 Top 5</h2>
            <p className="summary-desc">
              T1/T2 입·출국 합계를 기준으로 가장 혼잡한 시간대를 보여줍니다.
            </p>

            {topSlots.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#9ca3af' }}>
                아직 데이터가 없습니다. 먼저 상단 버튼으로 데이터를 불러와 주세요.
              </p>
            ) : (
              <div className="summary-list">
                {topSlots.map((slot, index) => (
                  <div key={slot.time + index} className="summary-item">
                    <span className="summary-item-label">
                      {index + 1}. {slot.time || '시간 미상'}
                    </span>
                    <span className="summary-item-value">
                      {slot.total.toLocaleString('ko-KR')}명
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  )
}

export default App
