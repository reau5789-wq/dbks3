/* ================================================================
   동부광성생명샘교회 앱 설정
   ================================================================ */
window.APP_CONFIG = {
  appName: '동부광성생명샘교회',
  version: '2.0.10',
  copyright: 'ⓒ2026 Barista of Soul, All Rights Reserved.',

  /* 'demo' = 이 휴대폰(브라우저) 안에서만 저장되는 체험 모드
     'live' = Firebase에 연결된 실제 운영 모드 (아래 firebase 항목 입력 후) */
  mode: 'live',

  /* 맨 처음 관리자 (구글 로그인). firebase/firestore.rules 에도 같은 이메일이 들어 있습니다. */
  ownerEmail: 'reau5789@gmail.com',

  appUrl: 'https://reau5789-wq.github.io/dbks3/',

  /* Firebase 콘솔 > 프로젝트 설정 > 내 앱(웹)에서 복사해 붙여넣기 */
  firebase: {
    apiKey: 'AIzaSyCKFmIWW71uYb4FLR1yRi5R5mpJ0t_Zsqg',
    authDomain: 'dbks3-76594.firebaseapp.com',
    projectId: 'dbks3-76594',
    storageBucket: 'dbks3-76594.firebasestorage.app',
    messagingSenderId: '968897799934',
    appId: '1:968897799934:web:f22dae62d00dea57b427af'
  },

  /* 라운지별 입장 방식 — 지금은 모두 'open'(링크만 있으면 입장).
     나중에 로그인 기능을 넣을 때 라운지마다 access: 'member' 로 바꾸면 그 라운지만 로그인 후 입장하게 됩니다.
     화면 쪽 문지기는 js/app.js 의 gate(), 서버 쪽 문지기는 firebase/firestore.rules 의 canEnter() 한 곳씩입니다.
     온(ON) 라운지는 새가족 공간이라 항상 열어 둡니다. */
  /* 라운지 (이름·섬김이·소개는 앱의 [관리자 › 라운지 정보]에서도 바꿀 수 있습니다) */
  lounges: [
    {id: 'open', name: '오픈 라운지', access: 'open', intro: '성도 누구나 자유롭게 글을 남기는 곳입니다. 마음에 남은 말씀, 감사, 기도제목, 일상을 편하게 나눠 주세요.'}
  ],
  /* 예전 1~4라운지에 올라온 글도 오픈 라운지에 함께 보여 줍니다 */
  legacyRooms: ['1', '2', '3', '4'],
  /* 글마다 누를 수 있는 마음 표현 (필드 이름, 그림, 이름) */
  reactions: [['like', '👍', '좋아요'], ['amen', '🙏', '아멘'], ['heart', '❤️', '사랑해요']],
  /* 라운지 게시판 분류 */
  kinds: [
    {id: 'share', name: '말씀 나눔', hint: '말씀을 나누며 마음에 남은 것을 편하게 적어 주세요.'},
    {id: 'prayer', name: '기도제목', hint: '함께 기도할 제목을 적어 주세요.'},
    {id: 'daily', name: '일상', hint: '오늘 있었던 일, 감사한 일, 사진 한 장도 좋습니다.'},
    {id: 'meet', name: '모임 안내', hint: '언제, 어디서 모이는지 적어 주세요.'}
  ],
  newsKinds: ['교회 광고', '행사·모임', '다음세대', '경조사'],

  church: {
    address: '경기도 남양주시 화도읍 녹촌로 36',
    near: '마석고등학교 앞',
    homepage: 'https://www.dbks3.com',
    homepageNow: 'http://dbks3.dothome.co.kr',
    kakao: 'https://pf.kakao.com/_xaNXxan',
    youtube: 'https://www.youtube.com/@dbks3ch',
    /* 교회 인스타그램 주소 (비워 두면 홈의 인스타그램 버튼이 숨고 홈페이지 버튼이 넓어집니다) */
    instagram: 'https://www.instagram.com/dbks3ch/',
    /* 유튜브 채널 ID (UC로 시작). 이 채널의 '실시간 예배' 목록이 최신순으로 영상 상자에 나옵니다. */
    youtubeChannelId: 'UC1yHn1Ag6k6Gp-87dU2HdJA'
  },
  worship: [
    {group: '주일예배', rows: [['1부 전통예배', '주일 오전 10:00', '본당 그레이스홀'], ['2부 현대예배', '주일 오전 11:30', '본당 그레이스홀']]},
    {group: '다음세대 예배', rows: [['유아·유치부', '주일 오전 11:30', '1층 새싹홀'], ['아동부', '주일 오전 11:30', '1층 드림홀'], ['중고등부', '주일 오전 11:30', '2층 비전홀'], ['청년부', '주일 오전 11:30', '본당 그레이스홀'], ['청년부 모임', '예배 후', '2층 청년부실']]},
    {group: '주중 예배·기도', rows: [['새벽기도회', '월~토 오전 5:00', '2층 비전홀'], ['수요예배', '수요일 오후 7:30', '2층 비전홀'], ['기도의 집', '월~토 오전 5:00~오후 9:00', '2층 비전홀']]}
  ],

  photo: { max: 3, size: 1080, quality: 0.72 }
};
