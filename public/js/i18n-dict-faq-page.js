/**
 * NIARIM公式サイト /faq/ ページ追加項目 翻訳辞書
 *
 * - faq.a5: 「作品広場」への投稿経路を正しく説明する（作品の共有・公開手段）。
 *   data-i18n-html を使うためリンクタグを含む。
 * - faq.a8: プレミアムプランページへのリンクを含める。同じくdata-i18n-htmlで使用。
 * - faq.q9/a9: 「作品広場」に公開した作品のYouTube側の公開範囲・
 *   コメント可否・NIARIM内限定公開との違いを説明する新規項目。
 *   docs/AI設計書/29_動画投稿・ランキング機能仕様.md に基づく。
 */
(function () {
  "use strict";
  var DICT = window.NIARIM_I18N_DICT || (window.NIARIM_I18N_DICT = {});
  var DATA = {
    ja: {
      "meta.faq.title": "よくある質問 | NIARIM",
      "meta.faq.description":
        "NIARIMに関するよくある質問と回答をまとめています。",
      "faq.a5.html":
        '書き出した動画ファイルは、お使いの端末やSNSアプリを通じて自由に共有いただけます。また、投稿できるのはNIARIMで書き出した動画だけです。ホームの「作品一覧」（書き出し済み作品）から選んでNIARIMアプリ内からYouTubeへ投稿することで、<a href="/community/">「作品広場」</a>に作品を公開することもできます。',
      "faq.q8": "プレミアムプランでは何ができますか？",
      "faq.a8.html":
        '広告非表示、公式エンドマークの表示切り替え、ユーザーウォーターマーク、トーンカーブ、レベル補正などをご利用いただけます。詳しくは<a href="/premium/">プレミアムプランのページ</a>をご覧ください。',
      "faq.q9":
        "作品を「作品広場」に公開すると、YouTubeでも誰でも見られてしまいますか？",
      "faq.a9":
        "「作品広場」への公開は、NIARIMで書き出した動画をNIARIMアプリ内からYouTubeへ投稿することで行われますが、作品広場での公開・非公開はYouTube側の公開範囲とは独立した設定です。YouTube側を「限定公開」にしていても、NIARIMアプリ内の作品広場では通常どおり公開・再生でき、YouTube側の検索やおすすめには表示されにくくなります。限定公開の作品もランキングの対象です。（URLを知っている人だけが直接YouTube上でも視聴できる状態です。）逆に、YouTube側を「非公開」にしたり動画を削除したりすると、再生用URLが機能しなくなるため、NIARIM側の公開設定に関わらず作品広場での表示は自動的に停止します。（NIARIM側の公開設定自体は保持されるため、YouTube側の状態を戻せば表示も自動的に復帰します。）URLを知っている人にコメントされたくない場合は、YouTube側でコメントを無効にしておくと安心です。",
    },
    en: {
      "meta.faq.title": "FAQ | NIARIM",
      "meta.faq.description":
        "Frequently asked questions and answers about NIARIM.",
      "faq.a5.html":
        'You can freely share your exported video files through your device or other apps. Only videos exported from NIARIM can be posted. Choose one from “Works” on Home (your exported works) and post it to YouTube from within the NIARIM app to publish your work to the <a href="/community/">Work Plaza</a> by posting it to YouTube directly from within the NIARIM app.',
      "faq.q8": "What can I do with the Premium plan?",
      "faq.a8.html":
        'Premium removes ads and adds the option to hide the official end mark, a custom watermark, a tone curve, and levels adjustment. See the <a href="/premium/">Premium plan page</a> for details.',
      "faq.q9":
        "If I publish my work to the Work Plaza, can anyone see it on YouTube too?",
      "faq.a9":
        "Publishing to the Work Plaza happens by uploading a video exported from NIARIM to YouTube from within the NIARIM app, but the Work Plaza’s own public/private setting is independent of YouTube’s visibility setting. Even if the YouTube video is set to \"Unlisted,\" it still displays and plays normally in the Work Plaza, while staying largely hidden from YouTube’s own search and recommendations (only people with the direct link can view it there). Unlisted works are also included in the rankings. Conversely, if the YouTube video is set to \"Private\" or deleted, its playback URL stops working, so display in the Work Plaza is automatically suspended regardless of your NIARIM-side setting (your NIARIM setting itself is preserved, so display resumes automatically if the YouTube status is restored). If you don’t want comments from people who have the link, you can disable comments on the YouTube side for peace of mind.",
    },
    "zh-Hans": {
      "meta.faq.title": "常见问题 | NIARIM",
      "meta.faq.description": "汇总了关于 NIARIM 的常见问题与解答。",
      "faq.a5.html":
        '导出的视频文件可以自由地通过设备或其他应用进行分享。可以发布的只有从 NIARIM 导出的视频。请从主页的“作品一览”（已导出的作品）中选择，在 NIARIM 应用内投稿至 YouTube，从而发布到 <a href="/community/">“作品广场”</a>。',
      "faq.q8": "Premium 方案能做什么？",
      "faq.a8.html":
        '可移除广告、隐藏官方片尾标记、使用自定义水印、色调曲线、色阶调整等。详情请参阅<a href="/premium/">Premium 方案页面</a>。',
      "faq.q9": "把作品发布到“作品广场”后，在 YouTube 上是不是谁都能看到？",
      "faq.a9":
        "发布到“作品广场”是通过在 NIARIM 应用内将从 NIARIM 导出的视频上传到 YouTube 来实现的，但作品广场自身的公开/非公开设置与 YouTube 的公开范围是相互独立的。即使将 YouTube 视频设为“不公开列出”，它仍会在 NIARIM 作品广场中正常显示和播放，同时在 YouTube 自身的搜索和推荐中基本不会出现（只有知道链接的人才能在 YouTube 上直接观看）。不公开列出的作品也属于排行榜的对象。相反，如果将 YouTube 视频设为“私享”或将其删除，播放链接将失效，因此无论 NIARIM 侧的设置如何，作品广场中的显示都会自动停止（NIARIM 侧的设置本身会被保留，一旦 YouTube 状态恢复，显示也会自动恢复）。如果不希望被知道链接的人评论，建议在 YouTube 侧关闭评论功能。",
    },
    "zh-Hant": {
      "meta.faq.title": "常見問題 | NIARIM",
      "meta.faq.description": "彙整了關於 NIARIM 的常見問題與解答。",
      "faq.a5.html":
        '匯出的影片檔案可自由地透過裝置或其他應用程式進行分享。可以發佈的只有從 NIARIM 匯出的影片。請從首頁的「作品一覽」（已匯出的作品）中選擇，在 NIARIM 應用程式內投稿至 YouTube，藉此發布到 <a href="/community/">「作品廣場」</a>。',
      "faq.q8": "Premium 方案能做什麼？",
      "faq.a8.html":
        '可移除廣告、隱藏官方片尾標記、使用自訂浮水印、色調曲線、色階調整等。詳情請參閱<a href="/premium/">Premium 方案頁面</a>。',
      "faq.q9":
        "把作品發布到「作品廣場」後，在 YouTube 上是不是任何人都能看到？",
      "faq.a9":
        "發布到「作品廣場」是透過在 NIARIM App 內將從 NIARIM 匯出的影片上傳到 YouTube 來實現的，但作品廣場本身的公開/非公開設定與 YouTube 的公開範圍是彼此獨立的。即使將 YouTube 影片設為「不公開」，它仍會在 NIARIM 作品廣場中正常顯示與播放，同時在 YouTube 自身的搜尋與推薦中基本不會出現（只有知道連結的人才能在 YouTube 上直接觀看）。設為「不公開」的作品也屬於排行榜的對象。相反地，如果將 YouTube 影片設為「私人」或將其刪除，播放連結將失效，因此無論 NIARIM 端的設定為何，作品廣場中的顯示都會自動停止（NIARIM 端的設定本身會被保留，一旦 YouTube 狀態恢復，顯示也會自動恢復）。如果不希望被知道連結的人留言，建議在 YouTube 端關閉留言功能。",
    },
    ko: {
      "meta.faq.title": "자주 묻는 질문 | NIARIM",
      "meta.faq.description":
        "NIARIM에 관한 자주 묻는 질문과 답변을 정리했습니다.",
      "faq.a5.html":
        '내보낸 영상 파일은 사용 중인 기기나 다른 앱을 통해 자유롭게 공유하실 수 있습니다. 게시할 수 있는 것은 NIARIM에서 내보낸 동영상뿐입니다. 홈의 “작품 목록”(내보낸 작품)에서 골라 NIARIM 앱 안에서 YouTube에 업로드하여 <a href="/community/">“NIARIM 작품 광장”</a>에 공개할 수도 있습니다.',
      "faq.q8": "프리미엄 플랜으로 무엇을 할 수 있나요?",
      "faq.a8.html":
        '광고 제거, 공식 엔드마크 숨기기, 사용자 워터마크, 톤 커브, 레벨 보정 등을 이용하실 수 있습니다. 자세한 내용은 <a href="/premium/">프리미엄 플랜 페이지</a>를 확인해 주세요.',
      "faq.q9":
        "작품을 “NIARIM 작품 광장”에 공개하면 YouTube에서도 누구나 볼 수 있게 되나요?",
      "faq.a9":
        "“NIARIM 작품 광장” 공개는 NIARIM에서 내보낸 동영상을 NIARIM 앱 안에서 YouTube로 업로드함으로써 이루어지지만, 작품 광장 자체의 공개/비공개 설정은 YouTube의 공개 범위와는 독립된 설정입니다. YouTube 동영상을 “일부 공개(URL 공개)”로 설정해도 NIARIM 작품 광장에서는 평소대로 공개·재생되며, YouTube 자체의 검색이나 추천에는 거의 노출되지 않습니다(링크를 아는 사람만 YouTube에서 직접 시청할 수 있는 상태입니다). 일부 공개 작품도 랭킹 대상입니다. 반대로 YouTube 동영상을 “비공개”로 설정하거나 삭제하면 재생용 URL이 작동하지 않게 되므로, NIARIM 측 공개 설정과 관계없이 작품 광장에서의 표시가 자동으로 중단됩니다(NIARIM 측 공개 설정 자체는 유지되므로, YouTube 상태가 복구되면 표시도 자동으로 복구됩니다). 링크를 아는 사람에게 댓글을 받고 싶지 않다면 YouTube 쪽에서 댓글을 비활성화해 두면 안심할 수 있습니다.",
    },
    fr: {
      "meta.faq.title": "FAQ | NIARIM",
      "meta.faq.description":
        "Questions fréquentes et réponses à propos de NIARIM.",
      "faq.a5.html":
        "Vous pouvez partager librement vos fichiers vidéo exportés via votre appareil ou d’autres applications. Seules les vidéos exportées depuis NIARIM peuvent être publiées. Choisissez-en une dans « Œuvres » sur l’accueil (vos œuvres exportées) et postez-la sur YouTube depuis l’application NIARIM pour publier votre œuvre dans la <a href=\"/community/\">« Place des œuvres »</a> en la postant directement sur YouTube depuis l’application NIARIM.",
      "faq.q8": "Que puis-je faire avec l’offre Premium ?",
      "faq.a8.html":
        'Premium supprime les publicités et ajoute la possibilité de masquer la marque de fin officielle, un filigrane personnalisé, une courbe de tons et le réglage des niveaux. Voir la <a href="/premium/">page Premium</a> pour plus de détails.',
      "faq.q9":
        "Si je publie mon œuvre dans la Place des œuvres, tout le monde peut-il la voir aussi sur YouTube ?",
      "faq.a9":
        "La publication dans la Place des œuvres se fait en mettant en ligne sur YouTube, depuis l’application NIARIM, une vidéo exportée depuis NIARIM, mais le réglage public/privé de la Place des œuvres elle-même est indépendant du réglage de visibilité de YouTube. Même si la vidéo YouTube est définie sur « Non répertoriée », elle continue de s’afficher et de se lire normalement dans la Place des œuvres, tout en restant largement invisible dans la recherche et les recommandations de YouTube (seules les personnes disposant du lien direct peuvent la visionner là-bas). Les œuvres non répertoriées sont aussi incluses dans les classements. À l’inverse, si la vidéo YouTube est définie sur « Privée » ou supprimée, son URL de lecture cesse de fonctionner, donc l’affichage dans la Place des œuvres est automatiquement suspendu quel que soit votre réglage côté NIARIM (votre réglage NIARIM lui-même est conservé, donc l’affichage reprend automatiquement si le statut YouTube est rétabli). Si vous ne voulez pas de commentaires de la part des personnes ayant le lien, vous pouvez désactiver les commentaires côté YouTube par précaution.",
    },
    es: {
      "meta.faq.title": "Preguntas frecuentes | NIARIM",
      "meta.faq.description": "Preguntas frecuentes y respuestas sobre NIARIM.",
      "faq.a5.html":
        'Puedes compartir libremente tus archivos de vídeo exportados a través de tu dispositivo u otras apps. Solo se pueden publicar vídeos exportados desde NIARIM. Elige uno en «Obras» de Inicio (tus obras exportadas) y súbelo a YouTube desde la app NIARIM para publicar tu obra en la <a href="/community/">«Plaza de Obras»</a> subiéndola directamente a YouTube desde la app NIARIM.',
      "faq.q8": "¿Qué puedo hacer con el plan Premium?",
      "faq.a8.html":
        'Premium elimina los anuncios y añade la opción de ocultar la marca final oficial, marca de agua personalizada, curva de tonos y ajuste de niveles. Consulta la <a href="/premium/">página de Premium</a> para más detalles.',
      "faq.q9":
        "Si publico mi obra en la Plaza de Obras, ¿podrá verla cualquiera también en YouTube?",
      "faq.a9":
        "Publicar en la Plaza de Obras se hace subiendo a YouTube, desde dentro de la app NIARIM, un vídeo exportado desde NIARIM, pero el ajuste de público/privado de la propia Plaza de Obras es independiente de la configuración de visibilidad de YouTube. Aunque el vídeo de YouTube esté configurado como «No listado», seguirá mostrándose y reproduciéndose con normalidad en la Plaza de Obras, mientras permanece prácticamente invisible en la búsqueda y las recomendaciones de YouTube (solo quienes tengan el enlace directo podrán verlo allí). Las obras no listadas también entran en las clasificaciones. Por el contrario, si el vídeo de YouTube se configura como «Privado» o se elimina, su URL de reproducción deja de funcionar, por lo que la visualización en la Plaza de Obras se suspende automáticamente sin importar tu configuración en NIARIM (tu configuración de NIARIM se conserva, así que la visualización se reanuda automáticamente si se restablece el estado en YouTube). Si no quieres recibir comentarios de quienes tengan el enlace, puedes desactivar los comentarios en YouTube para mayor tranquilidad.",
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

/* Account guidance focused on what creators can do. */
(function(){ "use strict"; var entries={
  "ja": {
    "faq.a6": "作品を描くだけならアカウント登録は不要です。作品やプロジェクトは端末内に保存されます。作品広場に投稿するときはGoogleアカウントでのログインが必要です。"
  },
  "en": {
    "faq.a6": "You can draw and create without an account. Your works and projects are saved on your device. A Google account sign-in is required to post to the Work Plaza."
  },
  "zh-Hans": {
    "faq.a6": "无需注册账号也能进行创作。作品和项目保存在设备内。向作品广场投稿时需要登录 Google 账号。"
  },
  "zh-Hant": {
    "faq.a6": "無需註冊帳號也能進行創作。作品和專案會儲存在裝置內。投稿至作品廣場時需要登入 Google 帳號。"
  },
  "ko": {
    "faq.a6": "계정 등록 없이도 작품을 만들 수 있습니다. 작품과 프로젝트는 기기에 저장됩니다. 작품 광장에 게시하려면 Google 계정 로그인이 필요합니다."
  },
  "fr": {
    "faq.a6": "Aucun compte n’est nécessaire pour créer. Vos œuvres et projets sont enregistrés sur votre appareil. Une connexion avec un compte Google est requise pour publier dans la Place des œuvres."
  },
  "es": {
    "faq.a6": "Puedes crear sin registrarte. Tus obras y proyectos se guardan en el dispositivo. Para publicar en la Plaza de Obras, debes iniciar sesión con una cuenta de Google."
  }
}; var dictionary=window.NIARIM_I18N_DICT||(window.NIARIM_I18N_DICT={}); Object.keys(entries).forEach(function(locale){dictionary[locale]=Object.assign(dictionary[locale]||{},entries[locale]);});})();
