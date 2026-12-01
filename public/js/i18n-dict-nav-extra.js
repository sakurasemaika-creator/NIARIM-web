/**
 * NIARIM公式サイト ナビゲーション追加項目(About/Guide)翻訳辞書
 */
(function () {
  "use strict";
  var DICT = window.NIARIM_I18N_DICT || (window.NIARIM_I18N_DICT = {});
  var DATA = {
    ja: {
      "a11y.skipToMain": "本文へスキップ",
      "nav.premium": "プレミアム",
      "nav.community": "作品広場",
      "common.scrollTop": "ページトップへ戻る",
      "nav.about": "NIARIMとは",
      "nav.help": "使い方ガイド",
      "meta.about.title": "NIARIMとは | NIARIM",
      "meta.about.description":
        "手描きアニメ制作アプリNIARIMのコンセプト、対応環境、他にはない特徴的な機能をご紹介します。",
      "meta.help.title": "使い方ガイド | NIARIM",
      "meta.help.description":
        "NIARIMの機能概要とアプリ画面の図解、各機能の詳しい使い方を検索・閲覧できます。",
      "help.lead":
        "機能の全体像から、各ツールの詳しい使い方まで。画面イメージとあわせて確認できます。知りたい機能や操作を検索してください。",
      "help.detailsHeading": "各機能の詳しい使い方",
      "help.featureNavLabel": "機能の概要",
      "help.backToTop": "カテゴリ一覧へ戻る",
    },
    en: {
      "a11y.skipToMain": "Skip to main content",
      "nav.premium": "Premium",
      "nav.community": "Gallery",
      "common.scrollTop": "Back to top",
      "nav.about": "About",
      "nav.help": "Guide",
      "meta.about.title": "About NIARIM | NIARIM",
      "meta.about.description":
        "Learn about NIARIM's concept, supported environments, and the features that set it apart.",
      "meta.help.title": "Guide | NIARIM",
      "meta.help.description":
        "Explore NIARIM's features and app-screen diagrams, and search detailed guides for each tool.",
      "help.lead":
        "Explore NIARIM's features, view app-screen diagrams, and find detailed instructions for individual tools. Search for the feature or operation you need.",
      "help.detailsHeading": "Detailed how-to guides",
      "help.featureNavLabel": "Feature overview",
      "help.backToTop": "Back to categories",
    },
    "zh-Hans": {
      "a11y.skipToMain": "跳至主要内容",
      "nav.premium": "高级会员",
      "nav.community": "作品广场",
      "common.scrollTop": "返回顶部",
      "nav.about": "关于",
      "nav.help": "使用指南",
      "meta.about.title": "关于 NIARIM | NIARIM",
      "meta.about.description":
        "介绍手绘动画制作应用 NIARIM 的理念、支持环境以及独有的特色功能。",
      "meta.help.title": "使用指南 | NIARIM",
      "meta.help.description":
        "浏览 NIARIM 的功能总览和应用界面示意图，并搜索各项功能的详细使用指南。",
      "help.lead":
        "从功能总览到各项工具的详细操作，都可以结合应用界面示意图查看。搜索想了解的功能或操作即可。",
      "help.detailsHeading": "详细操作指南",
      "help.featureNavLabel": "功能概览",
      "help.backToTop": "返回分类列表",
    },
    "zh-Hant": {
      "a11y.skipToMain": "跳至主要內容",
      "nav.premium": "高級會員",
      "nav.community": "作品廣場",
      "common.scrollTop": "返回頂部",
      "nav.about": "關於",
      "nav.help": "使用指南",
      "meta.about.title": "關於 NIARIM | NIARIM",
      "meta.about.description":
        "介紹手繪動畫製作應用程式 NIARIM 的理念、支援環境以及獨有的特色功能。",
      "meta.help.title": "使用指南 | NIARIM",
      "meta.help.description":
        "瀏覽 NIARIM 的功能總覽與應用介面示意圖，並搜尋各項功能的詳細使用指南。",
      "help.lead":
        "從功能總覽到各項工具的詳細操作，都能搭配應用介面示意圖查看。搜尋想了解的功能或操作即可。",
      "help.detailsHeading": "詳細操作指南",
      "help.featureNavLabel": "功能總覽",
      "help.backToTop": "返回分類列表",
    },
    ko: {
      "a11y.skipToMain": "본문으로 건너뛰기",
      "nav.premium": "프리미엄",
      "nav.community": "작품 광장",
      "common.scrollTop": "위로 이동",
      "nav.about": "소개",
      "nav.help": "이용 가이드",
      "meta.about.title": "NIARIM 소개 | NIARIM",
      "meta.about.description":
        "손그림 애니메이션 제작 앱 NIARIM의 콘셉트, 지원 환경, 다른 앱에 없는 특징적인 기능을 소개합니다.",
      "meta.help.title": "이용 가이드 | NIARIM",
      "meta.help.description":
        "NIARIM의 기능 개요와 앱 화면 예시를 살펴보고 각 기능의 자세한 사용법을 검색할 수 있습니다.",
      "help.lead":
        "기능 전체 보기부터 각 도구의 자세한 사용법까지 앱 화면 예시와 함께 확인할 수 있습니다. 궁금한 기능이나 조작을 검색하세요.",
      "help.detailsHeading": "자세한 사용 방법",
      "help.featureNavLabel": "기능 개요",
      "help.backToTop": "카테고리 목록으로 돌아가기",
    },
    fr: {
      "a11y.skipToMain": "Passer au contenu principal",
      "nav.premium": "Premium",
      "nav.community": "Galerie",
      "common.scrollTop": "Retour en haut",
      "nav.about": "À propos",
      "nav.help": "Guide",
      "meta.about.title": "À propos de NIARIM | NIARIM",
      "meta.about.description":
        "Découvrez le concept de NIARIM, les environnements pris en charge et les fonctionnalités qui le distinguent.",
      "meta.help.title": "Guide | NIARIM",
      "meta.help.description":
        "Découvrez les fonctionnalités et les schémas de l’interface de NIARIM, puis recherchez des guides détaillés pour chaque outil.",
      "help.lead":
        "Découvrez les fonctionnalités de NIARIM et les instructions détaillées de chaque outil, accompagnées de schémas de l’interface. Recherchez la fonction ou l’opération souhaitée.",
      "help.detailsHeading": "Guides d’utilisation détaillés",
      "help.featureNavLabel": "Aperçu des fonctionnalités",
      "help.backToTop": "Retour aux catégories",
    },
    es: {
      "a11y.skipToMain": "Saltar al contenido principal",
      "nav.premium": "Premium",
      "nav.community": "Galería",
      "common.scrollTop": "Volver arriba",
      "nav.about": "Acerca de",
      "nav.help": "Guía",
      "meta.about.title": "Acerca de NIARIM | NIARIM",
      "meta.about.description":
        "Descubre el concepto de NIARIM, los entornos compatibles y las funciones que lo distinguen.",
      "meta.help.title": "Guía | NIARIM",
      "meta.help.description":
        "Explora las funciones y los esquemas de la interfaz de NIARIM, y busca guías detalladas para cada herramienta.",
      "help.lead":
        "Consulta un resumen de las funciones y las instrucciones detalladas de cada herramienta junto con esquemas de la interfaz. Busca la función o la operación que necesitas.",
      "help.detailsHeading": "Guías de uso detalladas",
      "help.featureNavLabel": "Resumen de funciones",
      "help.backToTop": "Volver a las categorías",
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
