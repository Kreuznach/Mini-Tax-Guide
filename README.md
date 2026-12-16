# Mini Tax Guide 2027 — 사업자 유형·직종별 절세 솔루션 & 세무 가이드

> **개인 일반과세자·간이과세자·법인사업자·프리랜서 및 직종별 2027년 종합소득세·법인세·상시 부가가치세 절세를 돕는 DB 없는 정적 웹서비스**

[![React](https://img.shields.io/badge/React-18-61dafb?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite)](https://vitejs.dev)

---

## 📋 서비스 개요

- **2축 맞춤화 (사업자 유형 × 직종)**: `개인 일반과세자 / 간이과세자 / 법인사업자 / 프리랜서·인적용역` × 8개 업종 선택 시 전체 섹션 자동 연동
- **2026~2027 확정 세법 반영**: 인적용역 원천징수 `3.3% → 2.2%`(2027.1.1 지급분), 노란우산공제 `최대 600만 원`(법인대표 총급여 8,000만 이하), 법인세율 전 구간 `+1%p`(2026 귀속·2027.3 신고), 간이과세 `1억 400만 원` / 전자세금계산서 `8,000만 원`, 신용카드 매출세액공제 한도 개편(`500만 원`), 2027 주말·공휴일 순연 마감일 반영
- **모바일 퍼스트 UX**: 모바일 하단 5탭 빠른 네비게이션, 가로 스냅 스크롤 필(Pill) 필터, 모바일 최상단 준비도 점수 카드, 다크 모드, PDF/인쇄 최적화
- **DB 없음 & 프라이버시**: 모든 데이터는 `/src/data/*.json` 정적 관리, 사용자 선택·체크 상태는 `localStorage`에만 저장

---

## ✨ 주요 기능

| 기능 | 설명 |
|---|---|
| **사업자 유형 × 직종 2축 설정** | 개인 일반·간이·법인·프리랜서 × 8개 업종 조합별 세무 브리핑(부가세·종소세/법인세 주기, 기준, 직종 절세 팁) |
| **2027 절세 솔루션 허브** | 2027 개정·종소세·상시 부가세·법인 절세 전략 13종(실행 단계·주의사항) + **부가세 매입세액 공제/불공제 판별표** |
| **30초 세무·절세 진단기** | 연 매출·순이익 기반 간이/일반/전자세금계산서·장부/성실신고 의무 판정 및 노란우산·연금저축/IRP·복식부기 공제 예상 절세액 시뮬레이션 |
| **2027 맞춤 세무 캘린더 & `.ics`** | 주말·공휴일 순연 반영, 월별 필 스트립 / 연간 핵심 보기 토글, **3일 전 알림 포함 `.ics` 캘린더 일괄 다운로드** |
| **맞춤 절세·증빙 체크리스트** | 22개 항목 사업자유형×직종 자동 필터, 가중치 점수(0~100), 카테고리 필터, **PDF / 인쇄 출력** 지원 |
| **검증된 FAQ & 공식 기관 링크** | 2027 개정 세법 Q&A 9종 + 홈택스·위택스·국세청·노란우산공제·국세법령정보시스템 공식 링크 |

---

## 🗂️ 프로젝트 구조

```
Mini-Tax-Guide/
├── index.html                  # Pretendard Variable, SEO/OG/JSON-LD (2027)
├── public/
│   ├── favicon.svg             # 경량 SVG 파비콘
│   ├── fav.png                 # PNG/Apple Touch 아이콘
│   ├── intro.png               # OG 공유 이미지
│   ├── robots.txt
│   ├── sitemap.xml
│   └── _redirects              # Cloudflare Pages SPA fallback
└── src/
    ├── App.tsx                 # 2축 프로필 & 체크리스트 전역 상태 관리
    ├── types/index.ts          # 전체 TypeScript 스키마
    ├── utils/
    │   ├── taxDate.ts          # 2027 정확한 D-Day·프로필 필터 유틸
    │   └── icsExport.ts        # RFC 5545 .ics 캘린더 생성·다운로드
    ├── hooks/                  # useLocalStorage, useTheme
    ├── styles/global.css       # 모바일 퍼스트 디자인 토큰 · 다크모드 · Print CSS
    ├── data/                   # 2026~2027 검증 세법 JSON 7종
    │   ├── businessTypes.json
    │   ├── industries.json
    │   ├── taxSolutions.json
    │   ├── taxCalendar.json
    │   ├── checklist.json
    │   ├── faq.json
    │   └── officialLinks.json
    └── components/
        ├── Header/
        ├── MobileBottomNav/    # 모바일 하단 5탭 고정 네비게이션
        ├── HeroSection/        # 사업자유형 빠른 전환 + 맞춤 D-Day 카드
        ├── ProfileSetupSection/
        ├── TaxSolutionsSection/
        ├── TaxDiagnosticSection/
        ├── TaxCalendarSection/
        ├── ChecklistSection/
        ├── FaqSection/
        ├── OfficialLinksSection/
        ├── Footer/
        └── Icon/
```

---

## 🚀 개발 및 배포

```bash
npm install
npm run dev      # 로컬 개발 서버
npm test         # 2027 세법·진단·캘린더·ICS 자동화 테스트 (Vitest)
npm run lint     # ESLint 정적 검사
npm run build    # TypeScript 검사 + 프로덕션 빌드
npm run preview  # 빌드 결과 미리보기
```

### Windows PowerShell에서 `npm.ps1` 실행 정책 오류가 발생할 때

Windows PowerShell 기본 정책(`Restricted`)에서는 `npm.ps1` 로드만 차단됩니다. 아래 방법 중 하나로 즉시 실행할 수 있습니다.

1. **`npm.cmd` 직접 사용 (권장 · 정책 변경 불필요)**
   ```powershell
   npm.cmd install
   npm.cmd test
   npm.cmd run lint
   npm.cmd run build
   npm.cmd run dev
   ```
2. **프로젝트 내장 런처 `run.cmd` 사용**
   ```powershell
   .\run.cmd install
   .\run.cmd test
   .\run.cmd build
   .\run.cmd dev
   ```
3. *(선택)* 현재 사용자 계정에 한해 PowerShell 로컬 스크립트 실행 허용
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

- **Vercel**: `vercel.json` SPA 리라이트 포함 (`npm run build` / `dist`)
- **Cloudflare Pages / Workers**: `public/_redirects`, `wrangler.toml` 포함 (`npm run deploy:pages`, `npm run deploy:workers`)

---

## ⚠️ 법적 고지

Mini Tax Guide는 **일반 정보 제공**을 목적으로 하며, 세무 신고를 대신하거나 공인세무사의 자문을 대체하지 않습니다.
실제 신고 전에는 국세청 홈택스·위택스 또는 세무 전문가의 최종 확인을 거치시기 바랍니다.
