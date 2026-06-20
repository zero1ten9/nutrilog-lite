# NutriLog Lite

교양 코딩 수업 기말 대체 과제용으로 만든 식단 & 칼로리 트래커 웹앱입니다.

## 프로젝트 소개

NutriLog Lite는 사용자가 회원가입/로그인 후 먹은 음식과 양(g)을 입력하면 예상 칼로리와 탄수화물/단백질/지방을 계산하고, 오늘의 섭취 현황을 차트로 보여주는 웹 서비스입니다.

## 구현 기능

- 회원가입 / 로그인 / 로그아웃
- 비밀번호 형식 검증: 영문+숫자 포함 8자 이상
- 회원가입 시 키, 체중, 나이, 목표 입력
- 입력한 프로필을 바탕으로 하루 권장 칼로리 자동 설정
- 음식명, 섭취량(g), 끼니, 날짜 입력
- 음식별 예상 칼로리 자동 계산
- 하루 목표 칼로리 수정 및 저장
- 오늘 섭취 칼로리 / 남은 칼로리 / 달성률 표시
- Chart.js를 활용한 도넛 차트와 막대그래프 시각화
- 끼니별 음식 기록 목록
- 기록 삭제 기능
- localStorage를 활용한 사용자별 데이터 저장

## 기술 스택

- HTML
- CSS
- JavaScript
- Chart.js
- GitHub Pages
- localStorage

## PRD 대비 조정한 점

초기 PRD에는 Node.js, Express, Firebase/SQLite, 식약처 Open API 연동이 포함되어 있었지만, GitHub Pages에서 바로 실행 가능한 정적 웹앱으로 만들기 위해 백엔드 기능은 MVP 범위로 축소했습니다.

대신 핵심 흐름인 “회원가입/로그인 → 프로필 설정 → 음식 기록 → 칼로리 계산 → 대시보드 시각화”를 중심으로 구현했습니다.

## 로그인 기능 설명

이 프로젝트의 로그인 기능은 과제 제출용 데모입니다.

GitHub Pages는 정적 웹사이트 배포 서비스이기 때문에 서버 기반 인증을 직접 처리하지 않습니다. 따라서 이 프로젝트에서는 이메일, 비밀번호, 프로필, 식단 기록을 현재 브라우저의 localStorage에 저장하는 방식으로 구현했습니다.

실제 서비스로 발전시킨다면 Firebase Authentication, Supabase Auth, 자체 Node.js 서버 등을 사용해 보안 인증을 구현할 수 있습니다.

## 실행 방법

1. 이 저장소를 다운로드하거나 클론합니다.
2. `index.html` 파일을 브라우저로 엽니다.
3. 회원가입 후 식단을 기록합니다.

## GitHub Pages 배포 방법

1. GitHub에서 새 repository를 만듭니다.
2. `index.html`, `style.css`, `app.js`, `README.md` 파일을 업로드합니다.
3. Repository의 **Settings > Pages**로 이동합니다.
4. Source를 `Deploy from a branch`로 설정합니다.
5. Branch를 `main`, folder를 `/root`로 설정합니다.
6. 생성된 GitHub Pages 링크를 과제 제출란에 제출합니다.

## 향후 개선 방향

- 실제 식품 데이터 API 연동
- Firebase/Supabase를 활용한 실제 로그인 기능
- 날짜별 통계 확인
- 음식 즐겨찾기 기능
- 사용자별 장기 식단 분석
