# 곁: 캠퍼스 AI 동행 비서

장애학생의 대학생활 참여 확대를 위한 AI 기반 배리어프리 캠퍼스 플랫폼 (2026 파밍톤 17번 주제) 프로토타입.

## 기능
- **음성 비서**: 말로 묻으면 시간표, 건물 접근성, 열린 제보를 보고 답하고 목적지를 길 안내로 넘김
- **내 시간표**: 에브리타임/포털 시간표 캡처를 AI가 읽어 등록
- **카메라 눈**: 웹캠/휴대폰 카메라 한 장을 AI가 읽어 문, 계단, 표지판을 음성으로 안내 (6초 자동 모드)
- **배리어 제보**: 사진+설명을 AI가 종류, 심각도, 영향받는 학생 유형으로 분류해 길 안내에 반영
- 키가 없거나 연결이 끊기면 데모 모드로 자동 전환

## 실제 데이터
| 데이터 | 출처 | 키 |
|---|---|---|
| 건물 위치, 출입구, 엘리베이터, 계단 | 오픈스트리트맵 Overpass (`/api/campus`) | 필요 없음 |
| 건물 장애인 편의시설 | 한국사회보장정보원 장애인편의시설 현황, 공공데이터포털 15092317 (`/api/facilities`) | `DATA_GO_KR_KEY` |
| 시간표 | 사용자가 올린 캡처를 AI가 읽음 | AI 키 |

## 배포 (Vercel)
1. 이 저장소를 Vercel에서 Import (Framework: Other, 빌드 설정 없음)
2. Settings → Environment Variables
   - `AI_PROVIDER` = `openai` | `anthropic` | `gemini` (`openai`는 OpenAI 호환 API 전부)
   - `AI_BASE_URL` = OpenAI 호환 주소 (예: 대회 제공 API 주소). 기본 `https://api.openai.com/v1`
   - `AI_MODEL` = 모델 이름 (이미지를 읽는 기능은 비전 지원 모델 필요)
   - `AI_API_KEY` = 키
   - `DATA_GO_KR_KEY` = 공공데이터포털 일반 인증키 (Decoding)
   - 선택: `FAC_LIST_OP` (편의시설 목록 오퍼레이션 이름, 기본 `getDisConvFaclList`), `CAMPUS_BBOX`
3. Redeploy. HTTPS 주소에서 카메라, 마이크가 동작함 (크롬 권장)

로컬: `npx vercel dev`

## 단축키
스페이스 마이크 · 1/2/3 화면 전환 · C 카메라 읽기 · R 다시 듣기 · Esc 음성 멈춤
