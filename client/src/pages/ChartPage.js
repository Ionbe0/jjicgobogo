// ChartPage.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useParams, Navigate } from 'react-router-dom';
import * as d3 from 'd3';
const API_BASE = process.env.REACT_APP_API_URL;

const CATEGORY_LABELS = {
  1: '의류',
  2: '가전제품',
  3: '전자기기',
  4: '생활용품',
  5: '도서·문구',
  6: '스포츠·레저',
  7: '건강·의료용품',
  // 추가 가능
};

// 컨테이너 크기 변화 감지 훅
function useResizeObserver(ref) {
  const [rect, setRect] = useState({ width: 600, height: 400 });
  useEffect(() => {
    if (!ref.current) return;
    const obs = new ResizeObserver((entries) => {
      for (const e of entries) {
        const cr = e.contentRect;
        setRect({ width: cr.width, height: cr.height });
      }
    });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return rect;
}

/* =========================
   Chart1: 도넛 (카테고리별 상품 수)
   ========================= */
function DonutChart({ data, total }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const { width } = useResizeObserver(wrapRef);

  // 글자 크기
  const LABEL_FONT = 22;
  const CENTER_FONT = 40;

  useEffect(() => {
    if (!svgRef.current) return;

    // 1) 래퍼 width 기준으로 정사각형 캔버스
    const w = Math.max(320, width);
    const h = w;

    // 2) 도넛 지름을 래퍼 width의 50%로 설정 → 반지름 r은 w*0.25
    const diameter = w * 0.8;
    const r = Math.max(30, diameter / 2 - 6); // 최소 반지름 보정
    const innerR = r * 0.6;

    // 3) SVG/그룹 세팅
    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `0 0 ${w} ${h}`)
      .attr('width', '100vw') //100vw로 수정함
      .attr('height', 'auto');

    svg.selectAll('*').remove();

    const g = svg.append('g').attr('transform', `translate(${w / 2},${h / 2})`);

    // 4) 파이/아크
    const pie = d3
      .pie()
      .sort(null)
      .value((d) => d.count);
    const arc = d3.arc().innerRadius(innerR).outerRadius(r);

    // 5) 도넛 섹터
    g.selectAll('path')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('stroke', 'white')
      .attr('stroke-width', 1)
      .attr('fill', (_, i) => d3.schemeTableau10[i % 10]);

    // 6) 라벨(도넛 링 위, 중앙 정렬)
    const labelArc = d3
      .arc()
      .innerRadius(r * 0.8)
      .outerRadius(r * 0.8);

    g.selectAll('text.slice-label')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('class', 'slice-label')
      .attr('transform', (d) => `translate(${labelArc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .style('font-size', `${LABEL_FONT}px`)
      .style('pointer-events', 'none')
      .text((d) => {
        const label = CATEGORY_LABELS[d.data.category_id] || `카테고리 ${d.data.category_id}`;
        return `${label} (${d.data.count}개)`;
      });

    // 7) 중앙 총합(완전 중앙 정렬)
    g.append('text').attr('text-anchor', 'middle').attr('dominant-baseline', 'middle').style('font-size', `${CENTER_FONT}px`).attr('font-weight', 700).text(`총 ${total}개`);
  }, [data, total, width]);

  return (
    <div ref={wrapRef} style={{ width: '100vw', margin: '0 auto', minHeight: 320, maxHeight: '100vh' }}>
      <svg ref={svgRef} style={{ maxHeight: '100vh', width: '100vw', height: 'auto' }} />
    </div>
  );
}

/* =========================
   Chart2: 가로 막대 (%) 판매 완료 비율
   ========================= */
function HorizontalBarPct({ data }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const { width } = useResizeObserver(wrapRef);

  const AXIS_FONT = 20; // 축 문자
  const VALUE_FONT = 20; // 바 끝 값 라벨

  useEffect(() => {
    const w = Math.max(320, width);
    const h = Math.max(220, 30 * data.length + 50);
    const m = { top: 20, right: 40, bottom: 36, left: 130 };

    const svg = d3.select(svgRef.current).attr('viewBox', `0 0 ${w} ${h}`).attr('width', '100vw').attr('height', 'auto');

    svg.selectAll('*').remove();

    const innerW = w - m.left - m.right;
    const innerH = h - m.top - m.bottom;

    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);

    const y = d3
      .scaleBand()
      .domain(data.map((d) => d.category_id))
      .range([0, innerH])
      .padding(0.2);

    const x = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.ratio) || 100])
      .nice()
      .range([0, innerW]);

    const yAxis = g.append('g').call(d3.axisLeft(y).tickFormat((id) => CATEGORY_LABELS[id] || `카테고리 ${id}`));
    yAxis.selectAll('text').style('font-size', `${AXIS_FONT}px`);

    const xAxis = g
      .append('g')
      .attr('transform', `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((v) => `${v}%`)
      );
    xAxis.selectAll('text').style('font-size', `${AXIS_FONT}px`);

    g.selectAll('rect.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', 0)
      .attr('y', (d) => y(d.category_id))
      .attr('width', (d) => x(d.ratio))
      .attr('height', y.bandwidth())
      .attr('fill', '#69b3a2');

    // 값 라벨
    g.selectAll('text.val')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'val')
      .attr('x', (d) => {
        const pos = x(d.ratio);
        return d.ratio >= 95 ? pos - 6 : pos + 6; // 조건부 위치
      })
      .attr('y', (d) => y(d.category_id) + y.bandwidth() / 2)
      .attr('text-anchor', (d) => (d.ratio >= 95 ? 'end' : 'start')) // 정렬도 반대로
      .attr('dominant-baseline', 'middle')
      .style('font-size', `${VALUE_FONT}px`)
      .style('fill', (d) => (d.ratio >= 95 ? 'white' : 'black')) // 내부면 흰 글씨
      .text((d) => `${d.ratio.toFixed(1)}%`);
  }, [data, width]);

  return (
    <div ref={wrapRef} style={{ width: '100%', minHeight: 260 }}>
      <svg ref={svgRef} />
    </div>
  );
}

/* =========================
   Chart3: 세로 막대 (10k+ 레이블)
   ========================= */
function VerticalBarCount({ data }) {
  const wrapRef = useRef(null);
  const svgRef = useRef(null);
  const { width } = useResizeObserver(wrapRef);

  const AXIS_FONT = 20; // 축 문자
  const VALUE_FONT = 20; // 막대 상단 값 라벨

  useEffect(() => {
    const w = Math.max(320, width);
    const h = 380;
    const m = { top: 20, right: 20, bottom: 70, left: 60 };

    const svg = d3.select(svgRef.current).attr('viewBox', `0 0 ${w} ${h}`).attr('width', '100%').attr('height', 'auto');

    svg.selectAll('*').remove();

    const innerW = w - m.left - m.right;
    const innerH = h - m.top - m.bottom;

    const g = svg.append('g').attr('transform', `translate(${m.left},${m.top})`);

    const x = d3
      .scaleBand()
      .domain(data.map((d) => d.price_range))
      .range([0, innerW])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.count) || 0])
      .nice()
      .range([innerH, 0]);

    const xAxis = g.append('g').attr('transform', `translate(0,${innerH})`).call(d3.axisBottom(x));
    xAxis.selectAll('text').style('font-size', `${AXIS_FONT}px`).attr('dy', '1.2em');

    const yAxis = g.append('g').call(d3.axisLeft(y));
    yAxis.selectAll('text').style('font-size', `${AXIS_FONT}px`);

    g.selectAll('rect.bar')
      .data(data)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', (d) => x(d.price_range))
      .attr('y', (d) => y(d.count))
      .attr('width', x.bandwidth())
      .attr('height', (d) => innerH - y(d.count))
      .attr('fill', '#f28e8e');

    g.selectAll('text.val')
      .data(data)
      .enter()
      .append('text')
      .attr('class', 'val')
      .attr('x', (d) => x(d.price_range) + x.bandwidth() / 2)
      .attr('y', (d) => y(d.count) - 6)
      .attr('text-anchor', 'middle')
      .style('font-size', `${VALUE_FONT}px`)
      .text((d) => d.count);
  }, [data, width]);

  return (
    <div ref={wrapRef} style={{ width: '100vw', minHeight: 380 }}>
      <svg ref={svgRef} />
    </div>
  );
}

/* =========================
   라우트에 따라 해당 차트 렌더
   ChartPage는 스스로 /analyze-data를 가져옵니다.
   ========================= */
const ChartPage = () => {
  const { which } = useParams();
  const [data, setData] = useState(null);
  const [msg, setMsg] = useState('로딩 중...');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;
    const fetchData = async () => {
      setLoading(true);
      setMsg('분석 데이터 가져오는 중...');
      try {
        const res = await fetch(`${API_BASE}/analyze/run`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result?.error || '분석 실패');
        if (!alive) return;
        setData(result);
        setMsg('완료');
      } catch (e) {
        if (!alive) return;
        setMsg(`오류: ${e.message}`);
        setData(null);
      } finally {
        if (alive) setLoading(false);
      }
    };
    fetchData();
    return () => {
      alive = false;
    };
  }, [which]); // 탭 전환 시에도 최신 데이터 유지(원하면 []로 바꿔 1회만 로딩)

  if (!which) return <Navigate to='chart1' replace />;

  if (!data) {
    return <div style={{ padding: 12 }}>{msg}</div>;
  }

  if (which === 'chart1') {
    const items = data.chart1?.items || [];
    const total = data.chart1?.total || 0;
    return (
      <div>
        <h4>카테고리별 상품 구성 비율</h4>
        <DonutChart data={items} total={total} />
      </div>
    );
  }

  if (which === 'chart2') {
    return (
      <div>
        <h4>카테고리별 판매 완료 비율</h4>
        <HorizontalBarPct data={data.chart2 || []} />
      </div>
    );
  }

  if (which === 'chart3') {
    return (
      <div>
        <h4>가격대 구간별 상품 수</h4>
        <VerticalBarCount data={data.chart3 || []} />
      </div>
    );
  }

  return <Navigate to='chart1' replace />;
};

export default ChartPage;
