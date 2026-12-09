/**
 * NIARIM公式サイト コミュニティ(作品広場)ページ 翻訳辞書
 *
 * NIARIMアプリの作品広場（docs/AI設計書/29_動画投稿・ランキング機能仕様.md
 * と、その実装）に基づく。アプリで提供している機能として紹介する。
 * - ランキング種類: ブックマーク（累計/年間/月間/週間/デイリー）とリポスト（累計）、Top50表示
 * - 更新頻度: 初期1日2〜4回、基本1日2回(14章)
 * - 閲覧(新着・ランキング・作者別一覧含む)はログイン不要、投稿・通報・
 *   ブロックのみGoogleログイン必須(2章)
 */
(function () {
  "use strict";
  var DICT = window.NIARIM_I18N_DICT || (window.NIARIM_I18N_DICT = {});
  var DATA = {
    ja: {
      "meta.community.title": "作品広場 | NIARIM",
      "meta.community.description":
        "NIARIMで作られた作品を、新着やランキングから発見できるコミュニティ機能のご紹介です。",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "作品広場",
      "communityPage.lead":
        "NIARIMで制作された作品を発見できるコミュニティ機能です。閲覧はログイン不要で、誰でも気軽に楽しめます。",
      "communityPage.tabs.overall": "累計",
      "communityPage.tabs.reposts": "リポスト",
      "communityPage.tabs.yearly": "年間",
      "communityPage.tabs.monthly": "月間",
      "communityPage.tabs.weekly": "週間",
      "communityPage.tabs.daily": "デイリー",
      "communityPage.tabs.latest": "新着",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "探し方はいろいろ",
      "communityPage.search.lead":
        "新着やランキングだけでなく、キーワード・タグ・作者からも作品を探せます。",
      "communityPage.search.keyword.title": "キーワードで探す",
      "communityPage.search.keyword.body":
        "気になる言葉で検索すれば、関連する作品を探せます。",
      "communityPage.search.tag.title": "タグから探す",
      "communityPage.search.tag.body":
        "好きなジャンルや興味のあるテーマのタグから作品を探せます。流行のコンテンツを追ったり、好きなジャンルを掘り下げたりできます。",
      "communityPage.search.author.title": "作者から探す",
      "communityPage.search.author.body":
        "気になる作品を見つけたら、その作者が公開しているほかの作品もチェックできます。お気に入りの作者を見つけて、新しい作品を追いかけましょう。",
      "communityPage.placeholder.label": "作品プレースホルダー",
      "communityPage.placeholder.title": "作品タイトル",
      "communityPage.placeholder.author": "作者名",
      "communityPage.moreInApp.body": "続きはアプリで",
      "communityPage.moreInApp.link": "NIARIMをダウンロードする",
      "communityPage.advanced.title": "もっと楽しく、もっと便利に",
      "communityPage.advanced.lead":
        "みんなでタグを育てたり、動画を流したまま画面を移動したり、スキマ時間にサクサク見たり。作品広場をもっと楽しむための工夫です。",
      "communityPage.advanced.tags.title": "みんなでそだてるタグ",
      "communityPage.advanced.tags.body":
        "タグは投稿者だけでなく誰でも追加・削除できます。投稿者は大事なタグをロックして、ほかの人が削除できないようにすることも可能です。タグをタップすれば、そのタグを持つ作品だけに絞り込んで探せます。",
      "communityPage.advanced.follow.title": "フォローとリポスト",
      "communityPage.advanced.follow.body":
        "気に入った作者は「フォロー」できます。「フォロー中」タブに切り替えると、その作者の新着だけをまとめて追いかけられます。他の人の作品は「リポスト」で紹介でき、フォロー中の作者が誰かの作品をリポストすると、その作品も「○○さんがリポスト」と表示されて「フォロー中」タブに並びます。フォロー中のユーザー、フォロワー、ブックマークした作品の一覧は、本人だけが閲覧できます。他のユーザーには、フォロー数とフォロワー数だけを表示します。フォロー、ブックマークまたはリポストを行っても、相手にその操作を知らせる個別通知は送信されません。",
      "communityPage.advanced.preview.title":
        "フローティングプレビュー・作品詳細",
      "communityPage.advanced.preview.body":
        "作品カードをタップしても、いきなり別の画面に切り替わりません。画面の隅に小さなプレビューウィンドウが表示され、動画を再生したままほかの画面を見て回れます。ドラッグで移動、リサイズも自由。「詳細へ」をタップすると、投稿日・投稿者・タグ・ブックマーク数などをまとめた作品詳細画面を確認できます。",
      "communityPage.advanced.shorts.title": "横画面と縦画面",
      "communityPage.advanced.shorts.body":
        "作品広場は横画面と縦画面の作品に分かれていて、タブの下の切り替えで表示する側を選べます。ランキングでは横画面と縦画面の作品を別々に数え、ブックマークの数が同じ作品は同じ順位になります。アプリで「縦画面」を選んで作品をタップすると、その作品から「縦画面モード」で再生し、上へスクロールすると前の作品、下へスクロールすると次の作品に移ります。",
      "communityPage.cta.title": "あなたの作品も、ここに。",
      "communityPage.cta.body":
        "NIARIMでアニメを制作して、作品広場に投稿してみませんか？",
      "communityPage.cta.link": "アプリをダウンロード",
    },
    en: {
      "meta.community.title": "Work Plaza | NIARIM",
      "meta.community.description":
        "Discover works made with NIARIM through new arrivals and rankings — an introduction to the community feature.",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "Work Plaza",
      "communityPage.lead":
        "A community feature for discovering work made with NIARIM. Browsing requires no login, so anyone can enjoy it casually.",
      "communityPage.tabs.overall": "All-time",
      "communityPage.tabs.reposts": "Reposts",
      "communityPage.tabs.yearly": "Yearly",
      "communityPage.tabs.monthly": "Monthly",
      "communityPage.tabs.weekly": "Weekly",
      "communityPage.tabs.daily": "Daily",
      "communityPage.tabs.latest": "New",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "More ways to discover",
      "communityPage.search.lead":
        "Beyond new arrivals and rankings, you can find works by keyword, tag, or author.",
      "communityPage.search.keyword.title": "Search by keyword",
      "communityPage.search.keyword.body":
        "Search for a word that interests you to find related works.",
      "communityPage.search.tag.title": "Browse by tag",
      "communityPage.search.tag.body":
        "Find works by tags for genres and topics you’re interested in — follow what’s trending or dig deeper into your favorite genre.",
      "communityPage.search.author.title": "Find by author",
      "communityPage.search.author.body":
        "Found a work you like? Check out the other works that author has posted. Find your favorite creators and follow their new work.",
      "communityPage.placeholder.label": "Work placeholder",
      "communityPage.placeholder.title": "Artwork title",
      "communityPage.placeholder.author": "Creator name",
      "communityPage.moreInApp.body": "See more in the app",
      "communityPage.moreInApp.link": "Download NIARIM",
      "communityPage.advanced.title": "Even more fun, even more convenient",
      "communityPage.advanced.lead":
        "Grow tags together, keep a video playing while you browse elsewhere, or breeze through works in your spare moments — extra touches that make the Work Plaza even more fun to use.",
      "communityPage.advanced.tags.title": "Tags anyone can help curate",
      "communityPage.advanced.tags.body":
        "Tags aren’t just for the poster — anyone can add or remove them. Posters can lock important tags so others can’t delete them. Tap a tag to narrow the list down to works that share it.",
      "communityPage.advanced.follow.title": "Follows and reposts",
      "communityPage.advanced.follow.body":
        "You can follow the creators you like. Switch to the \"Following\" tab to catch up on just their new work. You can share other people’s work with \"Repost\", and when someone you follow reposts a work it appears in your Following tab too, labeled \"Reposted by …\". Only you can view the lists of users you follow, your followers, and works you have bookmarked. Other users see only your following and follower counts. Following, bookmarking, or reposting does not send the other user an individual notification about that action.",
      "communityPage.advanced.preview.title": "Floating preview & work details",
      "communityPage.advanced.preview.body":
        'Tapping a work card doesn’t jump straight to another screen. A small preview window appears in the corner, letting the video keep playing while you browse elsewhere. Drag it around or resize it freely. Tap "Details" to see the full work-detail screen with post date, author, tags, and bookmark count.',
      "communityPage.advanced.shorts.title": "Landscape and portrait",
      "communityPage.advanced.shorts.body":
        "The Work Plaza is split into landscape and portrait works: choose which side to show with the switch under the tabs. Rankings count landscape and portrait works separately, and works with the same number of bookmarks share a place. In the app, choose “Portrait” and tap a work to watch it in “Portrait mode”: scroll up for the previous work and down for the next.",
      "communityPage.cta.title": "Your work could be here too.",
      "communityPage.cta.body":
        "Why not make an animation with NIARIM and post it to the Work Plaza for everyone to see?",
      "communityPage.cta.link": "Download the App",
    },
    "zh-Hans": {
      "meta.community.title": "作品广场 | NIARIM",
      "meta.community.description":
        "介绍可通过新作与排行榜发现 NIARIM 创作作品的社区功能。",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "作品广场",
      "communityPage.lead":
        "可发现使用 NIARIM 制作的作品的社区功能。浏览无需登录，任何人都能轻松享受。",
      "communityPage.tabs.overall": "累计",
      "communityPage.tabs.reposts": "转发",
      "communityPage.tabs.yearly": "年度",
      "communityPage.tabs.monthly": "月度",
      "communityPage.tabs.weekly": "周度",
      "communityPage.tabs.daily": "每日",
      "communityPage.tabs.latest": "新作",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "多种发现方式",
      "communityPage.search.lead":
        "除了新作与排行榜，还可以通过关键词、标签、作者来查找作品。",
      "communityPage.search.keyword.title": "按关键词搜索",
      "communityPage.search.keyword.body":
        "搜索感兴趣的词语，即可找到相关作品。",
      "communityPage.search.tag.title": "按标签查找",
      "communityPage.search.tag.body":
        "通过喜欢的类型或感兴趣的主题标签查找作品，追踪流行内容或深入挖掘自己喜欢的类型。",
      "communityPage.search.author.title": "按作者查找",
      "communityPage.search.author.body":
        "发现感兴趣的作品后，还可以查看该作者发布的其他作品。找到喜欢的创作者，持续追踪其新作品。",
      "communityPage.placeholder.label": "作品预留位",
      "communityPage.placeholder.title": "作品标题",
      "communityPage.placeholder.author": "作者名",
      "communityPage.moreInApp.body": "更多内容请在应用内查看",
      "communityPage.moreInApp.link": "下载 NIARIM",
      "communityPage.advanced.title": "更多乐趣，更多便利",
      "communityPage.advanced.lead":
        "大家一起培养标签、边播放视频边浏览其他界面、利用零碎时间轻松浏览——这些都是让作品广场更好玩的巧思。",
      "communityPage.advanced.tags.title": "大家一起维护的标签",
      "communityPage.advanced.tags.body":
        "标签不仅限于投稿者，任何人都可以添加或删除。投稿者可以锁定重要标签，防止他人删除。点击标签即可只筛选出带有该标签的作品。",
      "communityPage.advanced.follow.title": "关注与转发",
      "communityPage.advanced.follow.body":
        "可以关注喜欢的作者。切换到“关注”标签，即可只追看该作者的新作品。他人的作品可通过“转发”介绍出去；关注的作者转发了某个作品时，该作品也会标注“○○转发”并出现在“关注”标签中。仅本人可查看关注的用户列表、粉丝列表和已收藏的作品列表。其他用户只能看到关注数和粉丝数。关注、收藏或转发时，系统不会向对方发送有关该操作的单独通知。",
      "communityPage.advanced.preview.title": "悬浮预览与作品详情",
      "communityPage.advanced.preview.body":
        "点击作品卡片不会立即跳转到其他界面。屏幕角落会出现一个小型预览窗口，让视频继续播放的同时可以浏览其他界面。可自由拖动、调整大小。点击“查看详情”即可看到汇总了投稿日期、投稿者、标签、收藏数等信息的作品详情页面。",
      "communityPage.advanced.shorts.title": "横屏和竖屏",
      "communityPage.advanced.shorts.body":
        "作品广场分为横屏作品和竖屏作品，可以在标签页下方的切换中选择要显示的一侧。排行榜中横屏作品和竖屏作品分别计算，收藏数相同的作品名次相同。在应用中选择“竖屏”后点按作品，即可从该作品开始以“竖屏模式”播放，向上滚动切换到上一个作品，向下滚动切换到下一个作品。",
      "communityPage.cta.title": "你的作品，也能在这里展示。",
      "communityPage.cta.body":
        "用 NIARIM 制作动画，投稿到作品广场，与大家分享吧。",
      "communityPage.cta.link": "下载应用",
    },
    "zh-Hant": {
      "meta.community.title": "作品廣場 | NIARIM",
      "meta.community.description":
        "介紹可透過新作與排行榜發現 NIARIM 創作作品的社群功能。",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "作品廣場",
      "communityPage.lead":
        "可發現使用 NIARIM 製作的作品的社群功能。瀏覽無需登入，任何人都能輕鬆享受。",
      "communityPage.tabs.overall": "累計",
      "communityPage.tabs.reposts": "轉發",
      "communityPage.tabs.yearly": "年度",
      "communityPage.tabs.monthly": "月度",
      "communityPage.tabs.weekly": "每週",
      "communityPage.tabs.daily": "每日",
      "communityPage.tabs.latest": "新作",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "多種發現方式",
      "communityPage.search.lead":
        "除了新作與排行榜，還可以透過關鍵字、標籤、作者來查找作品。",
      "communityPage.search.keyword.title": "以關鍵字搜尋",
      "communityPage.search.keyword.body":
        "搜尋感興趣的詞語，即可找到相關作品。",
      "communityPage.search.tag.title": "從標籤查找",
      "communityPage.search.tag.body":
        "透過喜歡的類型或感興趣的主題標籤查找作品，追蹤流行內容或深入挖掘自己喜歡的類型。",
      "communityPage.search.author.title": "從作者查找",
      "communityPage.search.author.body":
        "發現感興趣的作品後，還可以查看該作者發布的其他作品。找到喜歡的創作者，持續追蹤其新作品。",
      "communityPage.placeholder.label": "作品預留位",
      "communityPage.placeholder.title": "作品標題",
      "communityPage.placeholder.author": "作者名",
      "communityPage.moreInApp.body": "更多內容請在應用程式內查看",
      "communityPage.moreInApp.link": "下載 NIARIM",
      "communityPage.advanced.title": "更多樂趣，更多便利",
      "communityPage.advanced.lead":
        "大家一起培養標籤、邊播放影片邊瀏覽其他畫面、利用零碎時間輕鬆瀏覽——這些都是讓作品廣場更好玩的巧思。",
      "communityPage.advanced.tags.title": "大家一起維護的標籤",
      "communityPage.advanced.tags.body":
        "標籤不僅限於投稿者，任何人都可以新增或刪除。投稿者可以鎖定重要標籤，防止其他人刪除。點擊標籤即可只篩選出帶有該標籤的作品。",
      "communityPage.advanced.follow.title": "追蹤與轉發",
      "communityPage.advanced.follow.body":
        "可以追蹤喜歡的作者。切換到「追蹤中」分頁，即可只追看該作者的新作品。他人的作品可透過「轉發」介紹出去；追蹤的作者轉發了某個作品時，該作品也會標註「○○轉發」並出現在「追蹤中」分頁中。僅本人可查看追蹤的使用者清單、粉絲清單與已收藏的作品清單。其他使用者僅能看到追蹤數與粉絲數。追蹤、收藏或轉發時，系統不會向對方傳送有關該操作的個別通知。",
      "communityPage.advanced.preview.title": "浮動預覽與作品詳情",
      "communityPage.advanced.preview.body":
        "點擊作品卡片不會立即跳轉到其他畫面。螢幕角落會出現一個小型預覽視窗，讓影片繼續播放的同時可以瀏覽其他畫面。可自由拖曳、調整大小。點擊「查看詳情」即可看到彙整了投稿日期、投稿者、標籤、收藏數等資訊的作品詳情畫面。",
      "communityPage.advanced.shorts.title": "橫向和直向",
      "communityPage.advanced.shorts.body":
        "作品廣場分為橫向作品和直向作品，可以在分頁下方的切換中選擇要顯示的一側。排行榜中橫向作品和直向作品分別計算，收藏數相同的作品名次相同。在應用程式中選擇「直向」後點按作品，即可從該作品開始以「直向模式」播放，向上捲動切換到上一個作品，向下捲動切換到下一個作品。",
      "communityPage.cta.title": "你的作品，也能在這裡展示。",
      "communityPage.cta.body":
        "用 NIARIM 製作動畫，投稿到作品廣場，與大家分享吧。",
      "communityPage.cta.link": "下載應用程式",
    },
    ko: {
      "meta.community.title": "작품 광장 | NIARIM",
      "meta.community.description":
        "NIARIM으로 만든 작품을 신작과 랭킹에서 발견할 수 있는 커뮤니티 기능을 소개합니다.",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "작품 광장",
      "communityPage.lead":
        "NIARIM으로 제작된 작품을 발견할 수 있는 커뮤니티 기능입니다. 열람은 로그인 없이 가능해 누구나 부담 없이 즐길 수 있습니다.",
      "communityPage.tabs.overall": "누적",
      "communityPage.tabs.reposts": "리포스트",
      "communityPage.tabs.yearly": "연간",
      "communityPage.tabs.monthly": "월간",
      "communityPage.tabs.weekly": "주간",
      "communityPage.tabs.daily": "일간",
      "communityPage.tabs.latest": "신작",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "다양한 탐색 방법",
      "communityPage.search.lead":
        "신작·랭킹뿐 아니라 키워드·태그·작가로도 작품을 찾을 수 있습니다.",
      "communityPage.search.keyword.title": "키워드로 찾기",
      "communityPage.search.keyword.body":
        "궁금한 단어로 검색하면 관련 작품을 찾을 수 있습니다.",
      "communityPage.search.tag.title": "태그로 찾기",
      "communityPage.search.tag.body":
        "좋아하는 장르나 관심 있는 주제의 태그로 작품을 찾을 수 있습니다. 유행하는 콘텐츠를 따라가거나 좋아하는 장르를 깊이 탐색해 보세요.",
      "communityPage.search.author.title": "작가로 찾기",
      "communityPage.search.author.body":
        "마음에 드는 작품을 발견했다면 그 작가가 공개한 다른 작품도 확인할 수 있습니다. 좋아하는 작가를 찾아 새 작품을 계속 따라가 보세요.",
      "communityPage.placeholder.label": "작품 플레이스홀더",
      "communityPage.placeholder.title": "작품 제목",
      "communityPage.placeholder.author": "작성자 이름",
      "communityPage.moreInApp.body": "이어서 앱에서 보기",
      "communityPage.moreInApp.link": "NIARIM 다운로드",
      "communityPage.advanced.title": "더 즐겁게, 더 편리하게",
      "communityPage.advanced.lead":
        "모두 함께 태그를 가꾸거나, 영상을 재생한 채로 다른 화면을 둘러보거나, 자투리 시간에 가볍게 훑어보거나. 작품 광장을 더 즐겁게 만드는 장치들입니다.",
      "communityPage.advanced.tags.title": "모두가 함께 가꾸는 태그",
      "communityPage.advanced.tags.body":
        "태그는 게시자뿐만 아니라 누구나 추가·삭제할 수 있습니다. 게시자는 중요한 태그를 잠가 다른 사람이 삭제하지 못하게 할 수도 있습니다. 태그를 탭하면 해당 태그를 가진 작품만 좁혀서 찾을 수 있습니다.",
      "communityPage.advanced.follow.title": "팔로우와 리포스트",
      "communityPage.advanced.follow.body":
        "마음에 드는 작가를 팔로우할 수 있습니다. “팔로잉” 탭으로 전환하면 그 작가의 새 작품만 모아서 볼 수 있습니다. 다른 사람의 작품은 “리포스트”로 소개할 수 있으며, 팔로우 중인 작가가 어떤 작품을 리포스트하면 그 작품도 “○○님이 리포스트”로 표시되어 “팔로잉” 탭에 함께 나타납니다. 팔로잉 목록, 팔로워 목록, 북마크한 작품 목록은 본인만 볼 수 있습니다. 다른 사용자에게는 팔로잉 수와 팔로워 수만 표시합니다. 팔로우, 북마크 또는 리포스트를 해도 상대방에게 해당 작업에 대한 개별 알림이 전송되지 않습니다.",
      "communityPage.advanced.preview.title": "플로팅 미리보기·작품 상세",
      "communityPage.advanced.preview.body":
        "작품 카드를 탭해도 바로 다른 화면으로 전환되지 않습니다. 화면 구석에 작은 미리보기 창이 표시되어, 영상을 재생한 채로 다른 화면을 둘러볼 수 있습니다. 드래그로 이동하거나 자유롭게 크기를 조절할 수 있습니다. “상세보기”를 탭하면 게시일·작가·태그·북마크 수 등을 정리한 작품 상세 화면을 확인할 수 있습니다.",
      "communityPage.advanced.shorts.title": "가로 화면과 세로 화면",
      "communityPage.advanced.shorts.body":
        "작품 광장은 가로 화면 작품과 세로 화면 작품으로 나뉘며, 탭 아래의 전환에서 표시할 쪽을 고를 수 있습니다. 랭킹에서는 가로 화면과 세로 화면 작품을 따로 집계하며, 북마크 수가 같은 작품은 같은 순위가 됩니다. 앱에서 “세로 화면”을 고른 뒤 작품을 탭하면 그 작품부터 “세로 화면 모드”로 재생하며, 위로 스크롤하면 이전 작품, 아래로 스크롤하면 다음 작품으로 넘어갑니다.",
      "communityPage.cta.title": "당신의 작품도, 이곳에.",
      "communityPage.cta.body":
        "NIARIM으로 애니메이션을 만들어 작품 광장에 게시해 보지 않으시겠어요?",
      "communityPage.cta.link": "앱 다운로드",
    },
    fr: {
      "meta.community.title": "Place des œuvres | NIARIM",
      "meta.community.description":
        "Découvrez les œuvres créées avec NIARIM via les nouveautés et les classements — présentation de la fonctionnalité communautaire.",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "Place des œuvres",
      "communityPage.lead":
        "Une fonctionnalité communautaire pour découvrir les œuvres créées avec NIARIM. La consultation ne nécessite aucune connexion, pour que chacun en profite facilement.",
      "communityPage.tabs.overall": "Total",
      "communityPage.tabs.reposts": "Repartages",
      "communityPage.tabs.yearly": "Annuel",
      "communityPage.tabs.monthly": "Mensuel",
      "communityPage.tabs.weekly": "Hebdo",
      "communityPage.tabs.daily": "Quotidien",
      "communityPage.tabs.latest": "Nouveautés",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "Plusieurs façons de découvrir",
      "communityPage.search.lead":
        "Au-delà des nouveautés et des classements, trouvez des œuvres par mot-clé, tag ou auteur.",
      "communityPage.search.keyword.title": "Rechercher par mot-clé",
      "communityPage.search.keyword.body":
        "Recherchez un mot qui vous intéresse pour trouver des œuvres correspondantes.",
      "communityPage.search.tag.title": "Parcourir par tag",
      "communityPage.search.tag.body":
        "Trouvez des œuvres via des tags de genres ou de thèmes qui vous intéressent : suivez les tendances ou approfondissez votre genre préféré.",
      "communityPage.search.author.title": "Rechercher par auteur",
      "communityPage.search.author.body":
        "Vous avez trouvé une œuvre qui vous plaît\u00a0? Consultez les autres œuvres publiées par cet auteur. Repérez vos créateurs préférés et suivez leurs nouvelles publications.",
      "communityPage.placeholder.label": "Emplacement d’une œuvre",
      "communityPage.placeholder.title": "Titre de l'œuvre",
      "communityPage.placeholder.author": "Nom de l’auteur",
      "communityPage.moreInApp.body": "Voir la suite dans l’appli",
      "communityPage.moreInApp.link": "Télécharger NIARIM",
      "communityPage.advanced.title":
        "Encore plus de plaisir, encore plus pratique",
      "communityPage.advanced.lead":
        "Faites grandir les tags ensemble, gardez une vidéo en lecture pendant que vous naviguez ailleurs, ou parcourez les œuvres pendant vos moments libres — autant de petits plus qui rendent la Place des œuvres encore plus agréable à utiliser.",
      "communityPage.advanced.tags.title":
        "Des tags entretenus par tout le monde",
      "communityPage.advanced.tags.body":
        "Les tags ne sont pas réservés à l’auteur : tout le monde peut en ajouter ou en supprimer. L’auteur peut verrouiller les tags importants pour empêcher les autres de les supprimer. Touchez un tag pour ne voir que les œuvres qui le partagent.",
      "communityPage.advanced.follow.title": "Abonnements et repartages",
      "communityPage.advanced.follow.body":
        "Vous pouvez suivre les auteurs qui vous plaisent. L’onglet « Abonnements » ne montre alors que leurs nouveautés. « Repartager » permet de faire découvrir l’œuvre d’un autre : lorsqu’un auteur que vous suivez repartage une œuvre, celle-ci apparaît aussi dans votre onglet Abonnements, avec la mention « Repartagé par … ». Vous seul pouvez consulter les listes des personnes que vous suivez, de vos abonnés et des œuvres que vous avez mises en favori. Les autres utilisateurs ne voient que le nombre d’abonnements et d’abonnés. Suivre une personne, mettre une œuvre en favori ou la repartager ne déclenche aucune notification individuelle à l’autre utilisateur concernant cette action.",
      "communityPage.advanced.preview.title":
        "Aperçu flottant et détails de l’œuvre",
      "communityPage.advanced.preview.body":
        "Toucher une carte d’œuvre ne bascule pas immédiatement vers un autre écran. Une petite fenêtre d’aperçu apparaît dans un coin, laissant la vidéo continuer à jouer pendant que vous parcourez d’autres écrans. Déplacez-la ou redimensionnez-la librement. Touchez « Détails » pour voir l’écran complet avec la date de publication, l’auteur, les tags et le nombre de favoris.",
      "communityPage.advanced.shorts.title": "Horizontal et vertical",
      "communityPage.advanced.shorts.body":
        "La Place des œuvres est divisée entre œuvres horizontales et verticales : choisissez le côté à afficher avec le sélecteur sous les onglets. Les classements comptent séparément les œuvres horizontales et verticales, et les œuvres ayant le même nombre de favoris partagent la même place. Dans l’application, choisissez « Vertical », puis touchez une œuvre pour la regarder en « mode vertical » : faites défiler vers le haut pour l’œuvre précédente et vers le bas pour la suivante.",
      "communityPage.cta.title": "Votre œuvre pourrait aussi être ici.",
      "communityPage.cta.body":
        "Pourquoi ne pas créer une animation avec NIARIM et la publier dans la Place des œuvres pour que tout le monde la voie ?",
      "communityPage.cta.link": "Télécharger l’application",
    },
    es: {
      "meta.community.title": "Plaza de Obras | NIARIM",
      "meta.community.description":
        "Descubre las obras creadas con NIARIM a través de novedades y clasificaciones: una introducción a la función de comunidad.",
      "communityPage.eyebrow": "Community",
      "communityPage.title": "Plaza de Obras",
      "communityPage.lead":
        "Una función de comunidad para descubrir obras creadas con NIARIM. Consultar no requiere iniciar sesión, así que cualquiera puede disfrutarlo con facilidad.",
      "communityPage.tabs.overall": "Total",
      "communityPage.tabs.reposts": "Republicaciones",
      "communityPage.tabs.yearly": "Anual",
      "communityPage.tabs.monthly": "Mensual",
      "communityPage.tabs.weekly": "Semanal",
      "communityPage.tabs.daily": "Diaria",
      "communityPage.tabs.latest": "Novedades",
      "communityPage.search.eyebrow": "Discover",
      "communityPage.search.title": "Muchas formas de descubrir",
      "communityPage.search.lead":
        "Además de novedades y clasificaciones, puedes encontrar obras por palabra clave, etiqueta o autor.",
      "communityPage.search.keyword.title": "Buscar por palabra clave",
      "communityPage.search.keyword.body":
        "Busca una palabra que te interese para encontrar obras relacionadas.",
      "communityPage.search.tag.title": "Explorar por etiqueta",
      "communityPage.search.tag.body":
        "Encuentra obras mediante etiquetas de géneros o temas que te interesen: sigue lo que está de moda o profundiza en tu género favorito.",
      "communityPage.search.author.title": "Buscar por autor",
      "communityPage.search.author.body":
        "¿Encontraste una obra que te gusta? Consulta las demás obras publicadas por ese autor. Encuentra a tus creadores favoritos y sigue sus nuevas obras.",
      "communityPage.placeholder.label": "Espacio reservado para una obra",
      "communityPage.placeholder.title": "Título de la obra",
      "communityPage.placeholder.author": "Nombre del autor",
      "communityPage.moreInApp.body": "Ver más en la app",
      "communityPage.moreInApp.link": "Descargar NIARIM",
      "communityPage.advanced.title": "Aún más diversión, aún más comodidad",
      "communityPage.advanced.lead":
        "Haz crecer las etiquetas entre todos, mantén un vídeo reproduciéndose mientras navegas por otras pantallas, o recorre las obras en tus ratos libres: pequeños detalles que hacen la Plaza de Obras aún más divertida de usar.",
      "communityPage.advanced.tags.title": "Etiquetas que todos pueden cuidar",
      "communityPage.advanced.tags.body":
        "Las etiquetas no son solo cosa del autor: cualquiera puede añadirlas o eliminarlas. El autor puede bloquear las etiquetas importantes para que otros no puedan borrarlas. Toca una etiqueta para filtrar solo las obras que la comparten.",
      "communityPage.advanced.follow.title": "Seguimientos y republicaciones",
      "communityPage.advanced.follow.body":
        "Puedes seguir a los autores que te gusten. En la pestaña «Siguiendo» verás solo sus novedades. Con «Republicar» puedes dar a conocer la obra de otra persona: si un autor al que sigues republica una obra, esta también aparece en tu pestaña Siguiendo con la nota «Republicado por…». Solo tú puedes ver las listas de usuarios a los que sigues, de tus seguidores y de obras que has guardado. Los demás usuarios solo ven las cifras de seguidos y seguidores. Seguir, guardar o republicar no envía al otro usuario una notificación individual sobre esa acción.",
      "communityPage.advanced.preview.title":
        "Vista previa flotante y detalles de la obra",
      "communityPage.advanced.preview.body":
        "Tocar la tarjeta de una obra no te lleva de inmediato a otra pantalla. Aparece una pequeña ventana de vista previa en una esquina, dejando que el vídeo siga reproduciéndose mientras navegas por otras pantallas. Puedes arrastrarla o cambiar su tamaño libremente. Toca «Detalles» para ver la pantalla de detalles de la obra, con la fecha de publicación, el autor, las etiquetas y el número de marcadores.",
      "communityPage.advanced.shorts.title": "Horizontal y vertical",
      "communityPage.advanced.shorts.body":
        "La Plaza de Obras se divide en obras horizontales y verticales: elige qué lado mostrar con el selector bajo las pestañas. Las clasificaciones cuentan por separado las obras horizontales y verticales, y las obras con el mismo número de marcadores comparten puesto. En la app, elige «Vertical» y toca una obra para verla en «modo vertical»: desliza hacia arriba para ver la obra anterior y hacia abajo para ver la siguiente.",
      "communityPage.cta.title": "Tu obra también podría estar aquí.",
      "communityPage.cta.body":
        "Crea una animación con NIARIM y publícala en la Plaza de Obras para que todos la vean.",
      "communityPage.cta.link": "Descargar la app",
    },
  };
  for (var lang in DATA) {
    if (!DICT[lang]) DICT[lang] = {};
    var entries = DATA[lang];
    for (var key in entries) {
      DICT[lang][key] = entries[key];
    }
  }
})();
