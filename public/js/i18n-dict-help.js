/* Help search and navigation translations. Topic translations are synchronized separately. */
(function () {
  "use strict";
  var dict = window.NIARIM_I18N_DICT || (window.NIARIM_I18N_DICT = {});
  var labels = {
    "ja": {
      "help.title": "ヘルプ",
      "help.searchHint": "検索...",
      "help.clearSearch": "検索をやめる",
      "help.resultCount": "検索結果 {count}件",
      "help.noResults": "該当する項目が見つかりません",
      "help.sectionNavLabel": "ページ内ナビゲーション",
      "help.sectionNav.operations": "操作方法を探す",
      "help.sectionNav.features": "機能と画面を見る",
      "help.operationTitle": "操作方法を調べる",
      "help.operationLead": "ツールの使い方や設定方法を、キーワードやカテゴリから確認できます。",
    },
    "en": {
      "help.title": "Help",
      "help.searchHint": "Search...",
      "help.clearSearch": "Clear search",
      "help.resultCount": "Results ({count})",
      "help.noResults": "No matching items found",
      "help.sectionNavLabel": "On this page",
      "help.sectionNav.operations": "Find instructions",
      "help.sectionNav.features": "Explore features and screens",
      "help.operationTitle": "Find instructions",
      "help.operationLead": "Search by keyword or browse categories to learn how to use tools and settings.",
    },
    "zh-Hans": {
      "help.title": "帮助",
      "help.searchHint": "搜索...",
      "help.clearSearch": "清除搜索",
      "help.resultCount": "搜索结果（{count}）",
      "help.noResults": "未找到相关项目",
      "help.sectionNavLabel": "本页导航",
      "help.sectionNav.operations": "查找操作说明",
      "help.sectionNav.features": "查看功能与应用画面",
      "help.operationTitle": "查找操作说明",
      "help.operationLead": "可通过关键词搜索或浏览分类，了解工具和设置的使用方法。",
    },
    "zh-Hant": {
      "help.title": "說明",
      "help.searchHint": "搜尋...",
      "help.clearSearch": "清除搜尋",
      "help.resultCount": "搜尋結果（{count}）",
      "help.noResults": "找不到相符的項目",
      "help.sectionNavLabel": "本頁導覽",
      "help.sectionNav.operations": "查詢操作說明",
      "help.sectionNav.features": "查看功能與應用程式畫面",
      "help.operationTitle": "查詢操作說明",
      "help.operationLead": "可透過關鍵字搜尋或瀏覽分類，了解工具與設定的使用方式。",
    },
    "ko": {
      "help.title": "도움말",
      "help.searchHint": "검색...",
      "help.clearSearch": "검색 지우기",
      "help.resultCount": "검색 결과 {count}개",
      "help.noResults": "해당하는 항목을 찾을 수 없습니다",
      "help.sectionNavLabel": "페이지 내 탐색",
      "help.sectionNav.operations": "사용 방법 찾기",
      "help.sectionNav.features": "기능 및 앱 화면 보기",
      "help.operationTitle": "사용 방법 찾기",
      "help.operationLead": "키워드로 검색하거나 카테고리를 살펴보며 도구와 설정의 사용 방법을 확인할 수 있습니다.",
    },
    "fr": {
      "help.title": "Aide",
      "help.searchHint": "Rechercher...",
      "help.clearSearch": "Effacer la recherche",
      "help.resultCount": "Résultats ({count})",
      "help.noResults": "Aucun élément correspondant trouvé",
      "help.sectionNavLabel": "Sur cette page",
      "help.sectionNav.operations": "Rechercher une aide",
      "help.sectionNav.features": "Voir les fonctions et les écrans",
      "help.operationTitle": "Rechercher une aide",
      "help.operationLead": "Recherchez un mot-clé ou parcourez les catégories pour apprendre à utiliser les outils et les réglages.",
    },
    "es": {
      "help.title": "Ayuda",
      "help.searchHint": "Buscar...",
      "help.clearSearch": "Borrar búsqueda",
      "help.resultCount": "Resultados ({count})",
      "help.noResults": "No se encontraron elementos coincidentes",
      "help.sectionNavLabel": "En esta página",
      "help.sectionNav.operations": "Buscar instrucciones",
      "help.sectionNav.features": "Ver funciones y pantallas",
      "help.operationTitle": "Buscar instrucciones",
      "help.operationLead": "Busca por palabra clave o explora las categorías para aprender a usar las herramientas y los ajustes.",
    }
  };
  Object.keys(labels).forEach(function (lang) {
    Object.assign(dict[lang] || (dict[lang] = {}), labels[lang]);
  });
})();
