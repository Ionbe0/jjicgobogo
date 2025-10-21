// 이미지가 나오지 않을때 대비한 재사용 가능한 대체이미지 컴포넌트
import React, { useMemo } from 'react';
import fallbackImg from '../assets/fallback.png';

export default function ImageWithFallback({ src, alt = '', fallback = fallbackImg, ...props }) {
  // http/https 없는 상대경로를 서버 주소로 보정하고 싶다면:
  const resolvedSrc = useMemo(() => {
    if (!src) return '';
    const isAbsolute = /^https?:\/\//i.test(src);
    return isAbsolute ? src : `${window.location.protocol}//${window.location.hostname}:4000${src}`;
  }, [src]);

  return (
    <img
      style={{ opacity: 0.3 }}
      src={resolvedSrc}
      alt={alt}
      onError={(e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src = fallback;
      }}
      {...props}
    />
  );
}
