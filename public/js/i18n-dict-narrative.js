/**
 * NIARIM公式サイト 読み物形式の見出し・本文（narrative block）翻訳辞書
 *
 * ユーザーから提供された「修正版のHP全文」を、既存のカード形式のレイアウトは
 * 維持したまま、各セクションの冒頭に見出し＋本文という読み物形式のブロックとして
 * 追加するためのキー群。本文はできる限り原文のまま使用する。
 *
 * 例外（別途ご指示いただいた表現を優先し、原文から意図的に変更している箇所）：
 * - 「つくる人と、みる人の境界を曖昧に」系の表現 → 「クリエイターと視聴者の
 *   境界を曖昧に」系の表現に統一（hero.subtitle / about.name.body で対応済み）
 * - 「みんなの作品をみる」という名称 → 「作品広場」に統一
 */
(function () {
  "use strict";
  var DICT = window.NIARIM_I18N_DICT || (window.NIARIM_I18N_DICT = {});
  var DATA = {
    ja: {
      "narrative.home.cta.heading":
        "実際にアニメーションを<br>つくってみよう！",
      "narrative.home.cta.body":
        "描きたいと思ったら、すぐに始められる。一枚の絵からでも、何十枚ものフレームを使った作品でも。手描きで動かす。キーフレームで動かす。画像や音を組み合わせる。仕上げまでこだわって、自分だけの作品にする。そして完成したら、「作品広場」へ。つくって、公開して、みつけよう。NIARIMで、アニメーションをつくってみよう！",

      "narrative.drawing.1.heading": "描きたいものを、思い通りに。",
      "narrative.drawing.1.body":
        "ペンで描く。消す。塗る。選ぶ。変形する。必要な道具を使い分けながら、一枚の絵を仕上げていけます。",
      "narrative.drawing.2.heading": "自分の描き味をつくる。",
      "narrative.drawing.2.body":
        "Gペンやペン、エアブラシなどのブラシを使い分けるだけでなく、ブラシそのものを細かく調整できます。",
      "narrative.drawing.3.heading": "ブラシ設定",
      "narrative.drawing.3.body":
        "太さや不透明度はもちろん、フェードやストローク減衰、混色などを設定できます。水彩のように色をなじませたり、線の端をかすれさせたり。描き方に合わせて、自分好みの描き味に調整できます。",
      "narrative.drawing.4.heading": "筆圧と傾きにも対応",
      "narrative.drawing.4.body":
        "板タブ・液晶タブレットでは筆圧や傾きを利用できます。筆圧カーブを調整すれば、弱い力でも太く描けるようにするなど、自分の手癖に合わせて描き心地を変えられます。対応するペンのボタンには、消しゴムやスポイトなどの操作を割り当てることもできます。",

      "narrative.animation.1.heading": "手描きアニメーションをつくろう！",
      "narrative.animation.1.body":
        "一枚ずつ絵を描いて、フレームを重ねる。オニオンスキンで前後のフレームを確認しながら、動きのつながりを調整する。タイムラインでフレームやシーンを整理し、音にタイミングを合わせて絵を動かす。描いた絵が動き出すところまで、NIARIMひとつで完結します。",
      "narrative.animation.2.heading": "キャンバスモードとタイムラインモード",
      "narrative.animation.2.body":
        "NIARIMは、描くための「キャンバスモード」と、動かすための「タイムラインモード」に分かれています。お絵描きアプリと動画編集アプリを行き来する必要はありません。絵を描いて、そのまま動かして、音を合わせて仕上げる。制作の流れを一つのアプリにまとめています。",
      "narrative.animation.3.heading":
        "手描きだけじゃない。表現方法はひとつではありません。",
      "narrative.animation.3.body": "",
      "narrative.animation.4.heading": "キーフレームで動かす",
      "narrative.animation.4.body":
        "レイヤーの位置・拡大縮小・回転をキーフレームで指定。キーフレームの間は自動で補間されるので、パーツを動かしたモーションアニメーションもつくれます。複数のレイヤーをグループ化して、一緒に動かすこともできます。カメラキーフレームを使えば、パンやズームなどのカメラワークも設定できます。",
      "narrative.animation.5.heading": "画像や動画を使う",
      "narrative.animation.5.body":
        "画像や動画素材をタイムラインに配置して、手描きの絵と組み合わせられます。",
      "narrative.animation.6.heading": "ストップモーションも",
      "narrative.animation.6.body":
        "画像をフレームとして並べれば、ストップモーションのような作品も制作できます。手描きアニメーションを中心に、さまざまな表現方法を組み合わせられます。",

      "narrative.audio.1.heading": "音にタイミングを合わせて絵を動かす",
      "narrative.audio.1.body":
        "音声をタイムラインに配置して、音量やフェードイン・フェードアウトを調整できます。音声クリップには波形が薄く重ねて表示されるため、音の強弱を見ながら配置を調整できます。さらにタイムスタンプを打てば、音に合わせた口パクや動きのタイミングを確認する目印として使えます。",

      "narrative.editing.1.heading": "仕上げまで、しっかりこだわる。",
      "narrative.editing.1.body": "描いた後の調整も、NIARIMの中で。",
      "narrative.editing.2.heading": "レイヤー",
      "narrative.editing.2.body":
        "線画・色・背景などを分けて管理できます。レイヤーフォルダで整理したり、クリッピングを使ってはみ出しを防いだり。レイヤーのブレンドモードも豊富に用意しています。乗算、スクリーン、オーバーレイ、加算、減算などを使って、光や影の表現をつくれます。",
      "narrative.editing.3.heading": "アニメーションを、もっと効率よく。",
      "narrative.editing.3.body": "",
      "narrative.editing.4.heading": "共通レイヤー",
      "narrative.editing.4.body":
        "複数のフレームやシーンで同じ内容を表示できるレイヤーです。背景などの固定された要素を毎フレーム描き直す必要がありません。キャラクターを共通レイヤーにして、口だけを通常レイヤーに分けることもできます。キャラクター本体はそのまま表示しながら、口だけをフレームごとに描き替えて口パクさせることも可能です。",
      "narrative.editing.5.heading": "自動塗り",
      "narrative.editing.5.body":
        "線画をもとに、あらかじめ設定したパーツごとの色やトーンを使って自動で塗り分けます。同じキャラクターを何度も描く手描きアニメーションでは、色塗りの負担を大きく減らせます。グラデーションや縁取り、線画になじませる色トレスにも対応しています。※自動塗りは生成AIを使用した機能ではありません。設定したルールに基づいて色を塗り分けます。",

      "narrative.advanced.1.heading": "いつもの作業を、もっとスムーズに。",
      "narrative.advanced.1.body": "",
      "narrative.advanced.2.heading": "早替えツール",
      "narrative.advanced.2.body":
        "よく使うブラシやツールの組み合わせを登録して、ボタン一つで切り替え。「線画用」「色塗り用」「仕上げ用」など、自分だけの作業環境をつくれます。",
      "narrative.advanced.3.heading": "お気に入り",
      "narrative.advanced.3.body":
        "よく使うブラシやスタンプなどをお気に入りに登録。必要なものだけをすぐに呼び出せます。",
      "narrative.advanced.4.heading": "カラーピッカー",
      "narrative.advanced.4.body":
        "HSVとRGBを切り替えて色を選択。よく使うカラーセットはパレットに保存できます。",
      "narrative.advanced.5.heading": "トーンとスタンプで、表現を広げる。",
      "narrative.advanced.5.body": "",
      "narrative.advanced.6.heading": "トーン",
      "narrative.advanced.6.body":
        "トーンは色情報を持たないため、そのとき指定している色でトーンの模様を描画できます。網点やライン柄など、さまざまなパターンを組み合わせて作品を仕上げられます。",
      "narrative.advanced.7.heading": "スタンプ",
      "narrative.advanced.7.body":
        "スタンプは画像そのものが色情報を持っています。そのため、カラーチップで指定している色に関係なく、スタンプ固有の色で描画されます。効果線や背景パターン、小物などを登録して、必要なときにすぐ配置できます。回転や拡大縮小にも対応しています。",
      "narrative.advanced.8.heading": "ピクセルモード",
      "narrative.advanced.8.body":
        "ブラシ・フォント・スタンプにピクセルモードを適用できます。アンチエイリアスを取り除き、くっきりとしたドット絵風の表現に。スタンプをピクセルモードで加工して、ドット絵風の素材として使うこともできます。",
      "narrative.advanced.9.heading": "描画フィルター",
      "narrative.advanced.9.body":
        "レイヤーごとにフィルターを適用できます。ぼかし、シャープ、アンシャープマスク、トーンカーブ、レベル補正、周辺減光、ノイズ、レトロアニメ、ブラウン管、モニター風、アニメ風加工、縁取り、ドット絵、魚眼レンズ、質感変更、背景馴染ませなど。さらに、眼鏡断層フィルターでは、レンズの度数によってレンズ越しの景色がどのように歪んで見えるかを再現できます。",
      "narrative.advanced.10.heading": "演出フィルター",
      "narrative.advanced.10.body":
        "こちらはフレームやシーンごとに適用できる映像効果です。複数フレームをまとめて処理できるので、作品全体や一つのシーンに同じ演出を加えることもできます。ノイズや雨、モニター越しに見たような質感にするモニター風、ホログラムや金属のような光沢をまとわせる質感変更などの演出を重ねて、作品全体の雰囲気を仕上げられます。レイヤーを直接加工するなら描画フィルター。フレームやシーン全体を演出するなら演出フィルター。用途に合わせて使い分けられます。",

      "narrative.save.1.heading": "作品を軽く。制作を快適に。",
      "narrative.save.1.body":
        "アニメーション制作では、フレーム数やレイヤー数が増えるほどデータも大きくなります。NIARIMでは、長く制作を続けられるようにさまざまな軽量化の仕組みを用意しています。",
      "narrative.save.2.heading": "品質設定",
      "narrative.save.2.body":
        "低品質・中品質・高品質から選べるだけでなく、カスタム設定にも対応。保存方式やUndo回数、オニオンスキン、傾き検知など、端末の容量やスペックに合わせて細かな項目を調整できます。「容量を優先したい」「動作を軽くしたい」「Undoをもっと残したい」そんな使い方に合わせて、自分の環境を調整できます。",
      "narrative.save.3.heading": "自動保存",
      "narrative.save.3.body":
        "編集を始めると前回の作業を開きます。作品ファイルが壊れている場合は、自動保存から復旧します。",
      "narrative.save.4.heading": "セーブスロット",
      "narrative.save.4.body": "重要な状態を自分で選んで保存。",
      "narrative.save.5.heading": "セーブツリー",
      "narrative.save.5.body":
        "保存した状態から枝分かれして別の制作パターンを試せます。「この時点に戻って、別の展開を試したい」そんなときにも便利です。",
      "narrative.save.6.heading": "作品を、別の端末へ。",
      "narrative.save.6.body":
        "別の端末へ移したり、ほかの人へ渡したりする場合は、プロジェクトを.niashare形式で書き出します。プロジェクト本体は常に含まれます。画像・動画・音声・フォントは、書き出すときに種類ごとに含めるかを選べます。受け取ったファイルは、自分のプロジェクトとして複製して使えます。",
      "narrative.save.7.heading": "環境まるごと、引き継ぐ。",
      "narrative.save.7.body":
        ".niatraでアプリ環境を移行。新しい端末へ乗り換えるときは、.niatra形式の引き継ぎ機能が使えます。設定や素材だけでなく、ブラシ・自動塗り設定・テーマ・パレットなどをまとめて移行できるほか、制作中のプロジェクトも任意で選んで含められます。引き継ぎたい項目はチェックボックスから個別に選択できます。",
      "narrative.save.8.heading": "",
      "narrative.save.8.body":
        "作品を渡すなら.niashare。制作環境を引き継ぐなら.niatra。用途に合わせて使い分けられます。",

      "narrative.workspace.1.heading": "自分に合った制作環境へ。",
      "narrative.workspace.1.body": "",
      "narrative.workspace.2.heading": "テーマ・外観設定",
      "narrative.workspace.2.body":
        "アプリ全体のテーマや差し色を自分好みにカスタマイズできます。毎日使うアプリだからこそ、自分が使いやすい見た目に。",
      "narrative.workspace.3.heading": "ワークスペース設定",
      "narrative.workspace.3.body":
        "PC・DeXモードへの切り替えや、作業環境に合わせた設定を用意。左利きモードにも対応しています。※左利きモードはPC・DeXモードのみの機能です。",
      "narrative.workspace.4.heading": "ジェスチャー設定",
      "narrative.workspace.4.body":
        "2本指タップ、3本指タップ、スワイプ、長押しなどにUndo・Redo・フレーム移動・スポイトなどの操作を割り当てられます。よく使う操作を自分の手に合わせてカスタマイズできます。",

      "narrative.export.1.heading": "つくった作品を、もっと広く届けよう",
      "narrative.export.1.body":
        "完成した動画は、使い道に合わせて4つの形式から選んで書き出せます。1コマを画像にしたいときは、タイムラインからPNGまたはJPEGで保存できます。",

      "narrative.premium.1.heading": "プレミアムでもっと自由に。",
      "narrative.premium.1.body":
        "プレミアムでは、制作だけでなく作品の公開もさらに快適になります。",
      "narrative.premium.2.heading": "",
      "narrative.premium.2.body": "NIARIMのエンドマークは、MP4・WebM・AVIの本編末尾に付く5秒のロゴです。エンドマーク特典が有効な間は、作品ごとに表示を切り替えられます。期限後も作品の設定は保存されます。GIFにはエンドマークの代わりに、隅へ小さくNIARIMのアイコンとアプリ名が入ります。",

      "narrative.community.1.heading": "作品広場",
      "narrative.community.1.body":
        "NIARIMでつくられた作品を、誰でも気軽にみられる場所です。ログインしなくても作品を閲覧できます。",
      "narrative.community.2.heading": "新着順で、最新作をチェック",
      "narrative.community.2.body":
        "投稿されたばかりの作品を新着順でチェック。まだ知られていない作品の中から、あなた好みの作品が見つかるかもしれません。",
      "narrative.community.3.heading": "ランキングで、今話題の作品をチェック",
      "narrative.community.3.body":
        "ランキングは、その期間に新しく付いたブックマーク数またはおすすめ数で順位が決まります。デイリーは日本時間の0時から24時、週間は月曜0時から日曜24時、月間は1日0時から月末24時、年間は1月1日0時から12月31日24時までです。期間中はブックマークやおすすめが付くたびに順位が入れ替わり、期間が終わった時点の順位で確定します。ミッションの判定も、この確定した順位で行います。累計は全期間の合計です。ブックマーク数とおすすめ数のどちらも、デイリー・週間・月間・年間・累計で切り替えられます。YouTubeで限定公開の作品もランキングの対象です。",
      "narrative.community.4.heading": "キーワードで探す",
      "narrative.community.4.body":
        "気になる言葉で検索すれば、関連する作品を探せます。",
      "narrative.community.5.heading": "タグから探す",
      "narrative.community.5.body":
        "好きなジャンルや興味のあるテーマのタグから作品を探せます。そのとき流行しているコンテンツを探したり、自分の好きなジャンルを掘り下げたり。検索するほど、まだ知らなかった作品との出会いが広がります。",
      "narrative.community.6.heading": "作者から探す",
      "narrative.community.6.body":
        "気になる作品を見つけたら、その作者が公開しているほかの作品もチェックできます。お気に入りの作者を見つけて、新しい作品を追いかけることもできます。",
      "narrative.community.7.heading": "あなたの作品を投稿しよう。",
      "narrative.community.7.body":
        "NIARIMで書き出した動画だけを「作品広場」に投稿できます。ホームの「作品一覧」（書き出し済み作品）から選んで投稿します。自分の作品を誰かにみてもらう。誰かが気に入ってブックマークしてくれるかもしれません。無料会員は1日1作品まで。プレミアムなら1日3作品まで投稿できます。作品をつくったら、次は誰かに届けてみましょう。",
      "narrative.community.8.heading": "ログインもシンプルに。",
      "narrative.community.8.body":
        "NIARIM独自の会員登録は必要ありません。作品の投稿とブックマークは、Googleアカウントでログインすると利用できます。作品をみるだけならログイン不要です。",
      "narrative.community.9.heading": "人から作品へ。作品から人へ。",
      "narrative.community.9.body":
        "誰かの作品をみて、新しいアイデアが生まれる。つくった作品を公開して、また誰かがそれをみる。「自分もつくってみたい」そんな気持ちが、次の作品につながっていきます。あなたの作品が、誰かのお気に入りになる。そして、その作品をみた誰かが、また新しい作品をつくる。",
    },
    en: {
      "narrative.home.cta.heading": "Let’s actually make an animation!",
      "narrative.home.cta.body":
        "The moment you feel like drawing, you can just start. Whether it’s a single picture or a piece built from dozens of frames. Animate it by hand. Animate it with keyframes. Combine images and sound. Polish it all the way through and make it truly yours. And once it’s done, take it to the Work Plaza. Make it, publish it, discover it. Let’s make an animation with NIARIM!",

      "narrative.drawing.1.heading": "Draw exactly what you have in mind.",
      "narrative.drawing.1.body":
        "Draw with a pen. Erase. Fill. Select. Transform. Switch between the tools you need to finish a single piece.",
      "narrative.drawing.2.heading": "Build a drawing feel that’s yours.",
      "narrative.drawing.2.body":
        "Beyond switching between brushes like the G-pen, pen, and airbrush, you can fine-tune the brushes themselves.",
      "narrative.drawing.3.heading": "Brush settings",
      "narrative.drawing.3.body":
        "Adjust thickness and opacity, of course, plus fade, stroke decay, color mixing, and more. Blend colors together like watercolor, or fade out the end of a line. Adjust the feel of your strokes to match the way you draw.",
      "narrative.drawing.4.heading": "Pressure and tilt support",
      "narrative.drawing.4.body":
        "Pen tablets and pen displays let you use pressure and tilt. Adjust the pressure curve so a light touch can still draw a thick line, tailoring the feel of drawing to your own habits. You can also assign actions like eraser or eyedropper to your pen’s buttons.",

      "narrative.animation.1.heading": "Let’s make a hand-drawn animation!",
      "narrative.animation.1.body":
        "Draw one picture at a time and stack the frames. Check the onion skin to see the frames before and after, and refine how the motion connects. Organize frames and scenes on the timeline, and time the drawings to the sound. From the first stroke to the moment it moves, it’s all done in NIARIM.",
      "narrative.animation.2.heading": "Canvas mode and Timeline mode",
      "narrative.animation.2.body":
        'NIARIM is split into a "Canvas mode" for drawing and a "Timeline mode" for animating. There’s no need to bounce back and forth between a drawing app and a video editor. Draw, animate it right there, add sound, and finish. The whole creative flow is kept in a single app.',
      "narrative.animation.3.heading":
        "Not just hand-drawn. There’s more than one way to express yourself.",
      "narrative.animation.3.body": "",
      "narrative.animation.4.heading": "Animate with keyframes",
      "narrative.animation.4.body":
        "Set a layer’s position, scale, and rotation with keyframes. The frames in between are interpolated automatically, so you can create motion animation by moving parts. You can also group multiple layers together and move them as one. Camera keyframes let you set up camera work like pans and zooms, too.",
      "narrative.animation.5.heading": "Use images and video",
      "narrative.animation.5.body":
        "Place image or video material on the timeline and combine it with your hand-drawn art.",
      "narrative.animation.6.heading": "Stop motion, too",
      "narrative.animation.6.body":
        "Arrange images as frames to create stop-motion-style work as well. With hand-drawn animation at its core, you can combine a wide range of expressive techniques.",

      "narrative.audio.1.heading": "Time your drawings to the sound",
      "narrative.audio.1.body":
        "Place audio on the timeline and adjust volume and fade-in/fade-out. Each audio clip shows a faint waveform overlay, so you can see the sound’s loudness while adjusting its placement. You can also drop timestamps as markers to check lip-sync or movement timing against the sound.",

      "narrative.editing.1.heading":
        "Refine every detail, right to the finish.",
      "narrative.editing.1.body":
        "Adjustments after drawing happen right inside NIARIM, too.",
      "narrative.editing.2.heading": "Layers",
      "narrative.editing.2.body":
        "Manage line art, color, and backgrounds as separate layers. Organize them into layer folders, or use clipping to keep strokes from spilling over. A wide range of blend modes is available, too — use multiply, screen, overlay, add, subtract, and more to create light and shadow.",
      "narrative.editing.3.heading": "Make animation more efficient.",
      "narrative.editing.3.body": "",
      "narrative.editing.4.heading": "Common layers",
      "narrative.editing.4.body":
        "A layer that shows the same content across multiple frames or scenes. You don’t need to redraw fixed elements like backgrounds on every frame. You can even turn a character into a common layer while keeping just the mouth on a regular layer — the character stays put while only the mouth is redrawn frame by frame, giving you lip-sync.",
      "narrative.editing.5.heading": "Autofill",
      "narrative.editing.5.body":
        "Colors in each part automatically, using colors and tones you set in advance, based on the line art. For hand-drawn animation where the same character is drawn again and again, this greatly reduces the coloring workload. It also supports gradients, outlines, and color trace that blends into the line art. Note: autofill is not a generative-AI feature. It colors things in based on rules you set.",

      "narrative.advanced.1.heading": "Make your everyday work smoother.",
      "narrative.advanced.1.body": "",
      "narrative.advanced.2.heading": "Quick-switch tools",
      "narrative.advanced.2.body":
        "Register combinations of brushes and tools you use often, and switch between them with a single button. Build your own workflow for line art, coloring, finishing touches, and more.",
      "narrative.advanced.3.heading": "Favorites",
      "narrative.advanced.3.body":
        "Register the brushes, stamps, and more you use often as favorites. Pull up just what you need, instantly.",
      "narrative.advanced.4.heading": "Color picker",
      "narrative.advanced.4.body":
        "Switch between HSV and RGB to pick a color. Save colors you use often to a palette.",
      "narrative.advanced.5.heading":
        "Expand your expression with tones and stamps.",
      "narrative.advanced.5.body": "",
      "narrative.advanced.6.heading": "Tones",
      "narrative.advanced.6.body":
        "A tone carries no color information of its own, so it draws its pattern in whatever color you currently have selected. Combine dot patterns, line patterns, and more to finish your work.",
      "narrative.advanced.7.heading": "Stamps",
      "narrative.advanced.7.body":
        "A stamp’s image carries its own color information. That means it’s drawn in the stamp’s own colors, regardless of what’s selected on the color chip. Register effect lines, background patterns, props, and more, and place them instantly whenever you need them. Rotation and scaling are supported, too.",
      "narrative.advanced.8.heading": "Pixel mode",
      "narrative.advanced.8.body":
        "Apply pixel mode to brushes, fonts, and stamps. It removes anti-aliasing for a crisp, pixel-art look. You can even process a stamp in pixel mode to use it as pixel-art-style material.",
      "narrative.advanced.9.heading": "Draw filters",
      "narrative.advanced.9.body":
        "Apply a filter to each layer. Blur, sharpen, unsharp mask, tone curve, levels, vignette, noise, retro anime, CRT, monitor screen, anime-style, outline, pixel art, fisheye lens, texture, background blend, and more. The Lens Distortion filter can even reproduce how the view through a lens looks distorted, depending on the strength of the lens.",
      "narrative.advanced.10.heading": "Effect filters",
      "narrative.advanced.10.body":
        "These are visual effects you can apply per frame or per scene. Since multiple frames can be processed together, you can add the same effect across an entire piece or a single scene. Layer on effects like noise, rain, Monitor Screen (which makes the picture look as if seen on a screen), or Texture (which adds a holographic or metallic sheen) to finish the mood of the whole piece. Use a draw filter when you want to work on a layer directly; use an effect filter when you want to direct a whole frame or scene. Pick whichever fits what you’re doing.",

      "narrative.save.1.heading":
        "Keep your work light. Keep creating comfortably.",
      "narrative.save.1.body":
        "In animation production, data grows larger as frame and layer counts increase. NIARIM provides a range of mechanisms to help you keep creating for the long haul.",
      "narrative.save.2.heading": "Quality settings",
      "narrative.save.2.body":
        "Choose from Low, Medium, or High quality, or use a custom setting. Fine-tune things like the save method, undo count, onion skin, and tilt detection to match your device’s storage and specs. Whether you want to prioritize storage space, lighten performance, or keep more undo history, you can tune your own environment to fit.",
      "narrative.save.3.heading": "Autosave",
      "narrative.save.3.body":
        "When you open the editor, your work resumes where you left off. If the project file is damaged, NIARIM recovers it from an autosave.",
      "narrative.save.4.heading": "Save slots",
      "narrative.save.4.body":
        "Choose important states yourself and save them.",
      "narrative.save.5.heading": "Save tree",
      "narrative.save.5.body":
        'Branch off from a saved state to try a different creative direction. It’s handy whenever you think, "I want to go back to this point and try something different."',
      "narrative.save.6.heading": "Send your work to another device.",
      "narrative.save.6.body":
        "Export your project as a .niashare file to move it to another device or share it with someone else. The project itself is always included. You can choose whether to include images, video, audio, and fonts separately. When you receive a .niashare file, you can duplicate it as your own project.",
      "narrative.save.7.heading": "Carry your whole setup with you.",
      "narrative.save.7.body":
        "Use .niatra to migrate your app environment. When switching to a new device, the .niatra transfer feature has you covered. Beyond settings and materials, you can migrate brushes, autofill settings, themes, and palettes all together, and optionally include in-progress projects too. Pick exactly which items to carry over using checkboxes.",
      "narrative.save.8.heading": "",
      "narrative.save.8.body":
        "Use .niashare to hand off a piece of work; use .niatra to carry over your production environment. Pick whichever fits what you need.",

      "narrative.workspace.1.heading": "A workspace that fits you.",
      "narrative.workspace.1.body": "",
      "narrative.workspace.2.heading": "Theme & appearance settings",
      "narrative.workspace.2.body":
        "Customize the app’s overall theme and accent color to your liking. It’s an app you use every day, so make it look the way that works for you.",
      "narrative.workspace.3.heading": "Workspace settings",
      "narrative.workspace.3.body":
        "Switch between PC/DeX mode and adjust settings to fit your working style. Left-handed mode is supported, too. Note: left-handed mode is a PC/DeX mode–only feature.",
      "narrative.workspace.4.heading": "Gesture settings",
      "narrative.workspace.4.body":
        "Assign actions like undo, redo, frame navigation, or the eyedropper to two-finger tap, three-finger tap, swipe, long-press, and more. Customize the gestures you use often to fit your own hand.",

      "narrative.export.1.heading": "Share your work with more people.",
      "narrative.export.1.body":
        "Choose from four formats when exporting a finished animation. To save one frame as an image, export it from the timeline as a PNG or JPEG.",

      "narrative.premium.1.heading": "More freedom with Premium.",
      "narrative.premium.1.body":
        "Premium makes not just creating, but also publishing your work, even more comfortable.",
      "narrative.premium.2.heading": "",
      "narrative.premium.2.body": "The NIARIM end mark is a five-second logo appended to MP4, WebM, and AVI exports. While the benefit is active, you can show or hide it per project. Project preferences are kept after expiry. GIFs instead carry a small NIARIM icon and app name in a corner.",

      "narrative.community.1.heading": "Work Plaza",
      "narrative.community.1.body":
        "A place where anyone can casually browse work made with NIARIM. You can view work without logging in.",
      "narrative.community.2.heading": "Newly posted work",
      "narrative.community.2.body":
        "Check freshly posted work in order of newest first. You might find something you love among pieces nobody’s discovered yet.",
      "narrative.community.3.heading": "Check what’s trending on the rankings",
      "narrative.community.3.body":
        "Rankings are based on the number of new bookmarks or recommendations added during each period. Daily runs from 00:00 to 24:00 Japan time, weekly from Monday 00:00 to Sunday 24:00, monthly from 00:00 on the 1st to 24:00 on the last day of the month, and yearly from 00:00 on January 1 to 24:00 on December 31. Rankings update in real time as bookmarks and recommendations are added, and are finalized at the end of each period. Missions are judged using these finalized rankings. All-time is the total ever received. Both bookmark counts and recommendation counts can be switched between daily, weekly, monthly, yearly, and all-time. Works that are unlisted on YouTube are also included in the rankings.",
      "narrative.community.4.heading": "Search by keyword",
      "narrative.community.4.body":
        "Search a word you’re curious about to find related work.",
      "narrative.community.5.heading": "Browse by tag",
      "narrative.community.5.body":
        "Browse work by genre or by a tag for a theme you’re interested in. Discover whatever’s trending right now, or dig deeper into your favorite genre. The more you search, the more you’ll run into work you never knew existed.",
      "narrative.community.6.heading": "Find work by creator",
      "narrative.community.6.body":
        "Find a piece you like, and you can check out the other work its creator has published, too. Find a favorite creator and follow along as they post new work.",
      "narrative.community.7.heading": "Post your own work.",
      "narrative.community.7.body":
        "Only videos exported from NIARIM can be posted to the Work Plaza: choose one from “Works” on Home (your exported works). Let someone else see what you made. Someone might love it enough to bookmark it. Free members can post up to 1 piece a day; Premium members up to 3. Once you’ve made something, it’s time to share it with someone.",
      "narrative.community.8.heading": "Logging in stays simple, too.",
      "narrative.community.8.body":
        "There’s no separate NIARIM account to register for. Sign in with a Google account to post and bookmark works. You don’t need to log in at all just to browse.",
      "narrative.community.9.heading":
        "From people to work. From work to people.",
      "narrative.community.9.body":
        "See someone’s work, and a new idea is born. Publish what you made, and someone else sees it in turn. That feeling of \"I want to try making something too\" carries into the next piece. Your work becomes someone’s favorite. And whoever saw it goes on to make something new of their own.",
    },
    "zh-Hans": {
      "narrative.home.cta.heading": "一起来做一部动画吧！",
      "narrative.home.cta.body":
        "只要想画，随时都能开始。无论是一张画，还是由几十张帧组成的作品。用手绘让它动起来。用关键帧让它动起来。把图像和声音结合在一起。精心打磨到最后，做成真正属于你自己的作品。完成之后，把它带到“作品广场”。去创作，去发布，去发现。用NIARIM，来做一部动画吧！",

      "narrative.drawing.1.heading": "把心中所想，如实画出来。",
      "narrative.drawing.1.body":
        "用笔绘制。擦除。填色。选取。变形。灵活运用各种工具，完成一幅画作。",
      "narrative.drawing.2.heading": "打造属于自己的笔触。",
      "narrative.drawing.2.body":
        "除了可以切换G笔、笔、喷枪等多种画笔之外，还能细致调整画笔本身。",
      "narrative.drawing.3.heading": "画笔设置",
      "narrative.drawing.3.body":
        "不仅可以设置粗细和不透明度，还能调整渐隐、笔画衰减、混色等参数。可以像水彩一样晕开颜色，也可以让线条末端产生飞白效果。根据自己的画法，调整出称心如意的笔触。",
      "narrative.drawing.4.heading": "支持压感与倾斜",
      "narrative.drawing.4.body":
        "使用数位板、数位屏时可以利用压感与倾斜角度。调整压感曲线，可以让轻触也能画出粗线条，根据自己的习惯改变绘画手感。还可以为支持的触控笔按键分配橡皮擦、吸管等操作。",

      "narrative.animation.1.heading": "一起来做手绘动画吧！",
      "narrative.animation.1.body":
        "一张一张地画画，把帧叠加起来。用洋葱皮功能确认前后帧，调整动作的连贯性。用时间轴整理帧和场景，配合声音让画面动起来。从落笔到画面动起来的全过程，用一个NIARIM就能完成。",
      "narrative.animation.3.heading": "不止手绘。表现方式不止一种。",
      "narrative.animation.4.heading": "用关键帧让画面动起来",
      "narrative.animation.4.body":
        "通过关键帧指定图层的位置、缩放、旋转。关键帧之间会自动补间，因此也能制作移动部件的运动动画。还可以将多个图层编组，一起移动。使用摄像机关键帧，还能设置摇镜、变焦等运镜效果。",
      "narrative.animation.5.heading": "使用图像和视频",
      "narrative.animation.5.body":
        "将图像或视频素材放置到时间轴上，与手绘的画面组合在一起。",
      "narrative.animation.6.heading": "定格动画也可以",
      "narrative.animation.6.body":
        "将图像按顺序排列为帧，也能制作出类似定格动画的作品。以手绘动画为核心，可以组合运用多种多样的表现方式。",

      "narrative.audio.1.heading": "让画面配合声音动起来",
      "narrative.audio.1.body":
        "将音频放置到时间轴上，可以调整音量以及淡入淡出效果。音频片段上会淡淡地叠加显示波形，方便一边查看声音强弱一边调整位置。此外，打上时间戳后，还能作为对口型或动作节奏的参考标记，配合声音使用。",

      "narrative.editing.1.heading": "精益求精，直到完成为止。",
      "narrative.editing.1.body": "作画之后的调整，也在NIARIM中完成。",
      "narrative.editing.2.heading": "图层",
      "narrative.editing.2.body":
        "可以将线稿、颜色、背景等分开管理。用图层文件夹整理，或用剪贴功能防止溢出。图层的混合模式也十分丰富，通过正片叠底、滤色、叠加、加深、减淡等，营造光影效果。",
      "narrative.editing.3.heading": "让动画制作更高效。",
      "narrative.editing.4.heading": "公共图层",
      "narrative.editing.4.body":
        "一种可以在多个帧或场景中显示相同内容的图层。背景等固定不变的元素，无需每帧重新绘制。也可以将角色设为公共图层，只把嘴部分到普通图层中。这样角色本体保持不变，只需逐帧重新绘制嘴部，即可实现对口型效果。",
      "narrative.editing.5.heading": "自动上色",
      "narrative.editing.5.body":
        "基于线稿，使用预先为各部位设置好的颜色或网点纸自动分区上色。对于需要反复绘制同一角色的手绘动画来说，能大幅减轻上色负担。同时支持渐变、描边，以及让颜色融入线稿的颜色描线。※自动上色并非使用生成式AI的功能，而是根据你设置的规则进行区域上色。",

      "narrative.advanced.1.heading": "让日常创作更顺畅。",
      "narrative.advanced.2.heading": "快速切换工具",
      "narrative.advanced.2.body":
        "注册常用的画笔和工具组合，只需一个按钮即可切换。可以打造“线稿用”“上色用”“精修用”等专属于自己的工作方式。",
      "narrative.advanced.3.heading": "星标",
      "narrative.advanced.3.body":
        "给常用的画笔、图章等加星标。可以只把需要的项目立即调出。",
      "narrative.advanced.4.heading": "颜色选择器",
      "narrative.advanced.4.body":
        "可在HSV与RGB之间切换来选取颜色。常用的配色组合可以保存到调色板中。",
      "narrative.advanced.5.heading": "用网点纸和图章，拓展表现力。",
      "narrative.advanced.6.heading": "网点纸",
      "narrative.advanced.6.body":
        "网点纸本身不带有颜色信息，因此会以当前选中的颜色绘制出网点纸的图案。组合网点、线条等丰富多样的图案，来完成作品。",
      "narrative.advanced.7.heading": "图章",
      "narrative.advanced.7.body":
        "图章的图像本身带有颜色信息。因此，无论色板当前选中的是什么颜色，图章都会以其自身固有的颜色绘制。可以注册效果线、背景图案、小道具等，需要时立即放置。同时支持旋转与缩放。",
      "narrative.advanced.8.heading": "像素模式",
      "narrative.advanced.8.body":
        "可以为画笔、字体、图章应用像素模式。去除抗锯齿，呈现出清晰的像素画风格。也可以用像素模式处理图章，将其作为像素风格的素材使用。",
      "narrative.advanced.9.heading": "绘图滤镜",
      "narrative.advanced.9.body":
        "可以为每个图层应用滤镜。模糊、锐化、USM锐化、色调曲线、色阶、暗角、噪点、复古动漫、老电视、显示器风格、动漫风格、描边、像素画、鱼眼镜头、质感变换、背景融入等等。此外，眼镜断层滤镜还能再现透过不同度数镜片观察景物时产生的畸变效果。",
      "narrative.advanced.10.heading": "演出滤镜",
      "narrative.advanced.10.body":
        "这是一种可按帧或按场景应用的影像效果。由于可以一次性处理多个帧，因此能为整部作品或某个场景统一添加相同的演出效果。叠加噪点、下雨、让画面像隔着显示器观看的显示器风格，以及带来全息或金属般光泽的质感变换等演出效果，来完成整部作品的氛围。想直接加工图层，就用绘图滤镜；想为整个帧或场景增添演出效果，就用演出滤镜。可根据用途灵活选用。",

      "narrative.save.1.heading": "让作品更轻量，创作更舒适。",
      "narrative.save.1.body":
        "在动画制作中，帧数和图层数越多，数据也会越大。NIARIM提供了多种轻量化机制，帮助你长期持续创作。",
      "narrative.save.2.heading": "画质设置",
      "narrative.save.2.body":
        "除了可以从低画质、中画质、高画质中选择外，还支持自定义设置。可以根据设备的容量和性能，细致调整保存方式、撤销次数、洋葱皮、倾斜检测等各项参数。无论是想优先节省容量、想让运行更轻快，还是想保留更多撤销记录，都能按照自己的使用方式调整环境设置。",
      "narrative.save.3.heading": "自动保存",
      "narrative.save.3.body":
        "打开编辑器后可继续上次的工作。如果作品文件损坏，NIARIM 会从自动保存恢复。",
      "narrative.save.4.heading": "存档槽",
      "narrative.save.4.body": "由自己选择重要的状态进行保存。",
      "narrative.save.5.heading": "存档树",
      "narrative.save.5.body":
        "可以从已保存的状态中分支出去，尝试不同的创作方向。当你想“回到这个时间点，尝试另一种展开”时会非常方便。",
      "narrative.save.6.heading": "把作品发送到另一台设备。",
      "narrative.save.6.body":
        "将项目导出为 .niashare 文件，即可迁移到其他设备或分享给他人。文件始终包含项目本体。导出时可分别选择是否包含图像、视频、音频和字体。收到文件后，可以将它复制为自己的项目。",
      "narrative.save.7.heading": "把整个环境，原样带走。",
      "narrative.save.7.body":
        "通过.niatra迁移应用环境。更换新设备时，可以使用.niatra格式的迁移功能。不仅是设置和素材，还能将画笔、自动上色设置、主题和调色板一并迁移，还可以选择性地一并包含制作中的项目。想要迁移的项目可以通过复选框逐一选择。",
      "narrative.save.8.body":
        "要传递作品，就用.niashare；要迁移创作环境，就用.niatra。可根据用途灵活选用。",

      "narrative.workspace.1.heading": "打造属于自己的创作环境。",
      "narrative.workspace.2.heading": "主题、外观设置",
      "narrative.workspace.2.body":
        "可以将应用整体的主题和强调色自定义为自己喜欢的样子。正因为是每天都要用的应用，才更要打造成自己用起来顺手的样子。",
      "narrative.workspace.3.heading": "工作区设置",
      "narrative.workspace.3.body":
        "提供PC/DeX模式切换等适合不同工作方式的设置。同时也支持左手模式。※左手模式仅在 PC/DeX 模式下可用。",
      "narrative.workspace.4.heading": "手势设置",
      "narrative.workspace.4.body":
        "可以为双指点按、三指点按、滑动、长按等手势分配撤销、重做、帧移动、吸管等操作。可以根据自己的使用习惯，自定义常用操作。",

      "narrative.export.1.heading": "让你的作品被更多人看到",
      "narrative.export.1.body":
        "按用途选择四种格式之一，导出完成的动画。要保存单帧图像，可从时间轴导出 PNG 或 JPEG。",

      "narrative.premium.1.heading": "开通 Premium，创作更自由。",
      "narrative.premium.1.body":
        "Premium 会员不仅能让创作更舒适，发布作品也会更加轻松。",
      "narrative.premium.2.body": "NIARIM 片尾标记是 MP4、WebM 和 AVI 末尾的 5 秒标志。片尾标记权益有效时可按作品切换显示。到期后仍保留设置。GIF 不添加片尾标记，而是在角落加入小号 NIARIM 图标和应用名称。",

      "narrative.community.1.heading": "作品广场",
      "narrative.community.1.body":
        "一个任何人都可以轻松浏览NIARIM创作作品的地方。无需登录即可浏览作品。",
      "narrative.community.2.heading": "按最新顺序，查看最新作品",
      "narrative.community.2.body":
        "按最新发布顺序查看刚刚上传的作品。也许能在还未被大众发现的作品中，找到你喜欢的那一部。",
      "narrative.community.3.heading": "从排行榜，看看现在的热门作品",
      "narrative.community.3.body":
        "排行榜按每个期间内新增的收藏数或推荐数决定名次。每日为日本时间0时至24时，每周为周一0时至周日24时，每月为1日0时至月末24时，每年为1月1日0时至12月31日24时。期间内每新增一个收藏或推荐，名次都会实时变化，并在期间结束时确定最终名次。任务判定也以这一最终名次为准。累计为全部期间的总数。收藏数和推荐数都可以切换每日、每周、每月、每年和累计。在 YouTube 上设为不公开列出的作品也属于排行榜的对象。",
      "narrative.community.4.heading": "按关键词搜索",
      "narrative.community.4.body": "搜索你感兴趣的词语，即可找到相关作品。",
      "narrative.community.5.heading": "按标签浏览",
      "narrative.community.5.body":
        "可以从喜欢的类型或感兴趣的主题标签中寻找作品。既可以追踪当下流行的内容，也可以深入挖掘自己喜欢的类型。搜索得越多，就越能遇见还未曾了解过的作品。",
      "narrative.community.6.heading": "按作者查找",
      "narrative.community.6.body":
        "发现喜欢的作品后，还可以查看该作者发布的其他作品。找到喜欢的作者，追更他们的新作品。",
      "narrative.community.7.heading": "发布你自己的作品吧。",
      "narrative.community.7.body":
        "只有从 NIARIM 导出的视频才能发布到“作品广场”：请从主页的“作品一览”（已导出的作品）中选择。让别人看到你创作的作品。也许会有人喜欢并收藏它。免费会员每天最多可发布1部作品，Premium 会员每天最多可发布3部。创作完成后，不妨把它分享给某个人。",
      "narrative.community.8.heading": "登录也很简单。",
      "narrative.community.8.body":
        "无需注册NIARIM专属账号。使用 Google 账号登录后，即可发布和收藏作品。仅浏览作品则无需登录。",
      "narrative.community.9.heading": "从人到作品。从作品到人。",
      "narrative.community.9.body":
        "看到别人的作品，萌生出新的灵感。发布自己创作的作品，又被别人看到。“我也想试着创作”的心情，会延续到下一部作品之中。你的作品，会成为某个人的心头好。而看到这部作品的人，又会去创作全新的作品。",
    },
    "zh-Hant": {
      "narrative.home.cta.heading": "一起來做一部動畫吧！",
      "narrative.home.cta.body":
        "只要想畫，隨時都能開始。無論是一張畫，還是由數十張影格組成的作品。用手繪讓它動起來。用關鍵影格讓它動起來。把圖像和聲音結合在一起。精心打磨到最後，做成真正屬於你自己的作品。完成之後，把它帶到「作品廣場」。去創作，去發布，去發現。用NIARIM，來做一部動畫吧！",

      "narrative.drawing.1.heading": "把心中所想，如實畫出來。",
      "narrative.drawing.1.body":
        "用筆繪製。擦除。填色。選取。變形。靈活運用各種工具，完成一幅畫作。",
      "narrative.drawing.2.heading": "打造屬於自己的筆觸。",
      "narrative.drawing.2.body":
        "除了可以切換G筆、筆、噴槍等多種筆刷之外，還能細緻調整筆刷本身。",
      "narrative.drawing.3.heading": "筆刷設定",
      "narrative.drawing.3.body":
        "不僅可以設定粗細和不透明度，還能調整淡出、筆畫衰減、混色等參數。可以像水彩一樣暈開顏色，也可以讓線條末端產生飛白效果。根據自己的畫法，調整出稱心如意的筆觸。",
      "narrative.drawing.4.heading": "支援壓感與傾斜",
      "narrative.drawing.4.body":
        "使用繪圖板、繪圖螢幕時可以利用壓感與傾斜角度。調整壓感曲線，可以讓輕觸也能畫出粗線條，依照自己的習慣改變繪畫手感。還可以為支援的畫筆按鍵指定橡皮擦、滴管等操作。",

      "narrative.animation.1.heading": "一起來做手繪動畫吧！",
      "narrative.animation.1.body":
        "一張一張地畫畫，把影格疊加起來。用洋蔥皮功能確認前後影格，調整動作的連貫性。用時間軸整理影格和場景，配合聲音讓畫面動起來。從落筆到畫面動起來的全過程，用一個NIARIM就能完成。",
      "narrative.animation.3.heading": "不只手繪。表現方式不只一種。",
      "narrative.animation.4.heading": "用關鍵影格讓畫面動起來",
      "narrative.animation.4.body":
        "透過關鍵影格指定圖層的位置、縮放、旋轉。關鍵影格之間會自動補間，因此也能製作移動零件的動態動畫。還可以將多個圖層編組，一起移動。使用攝影機關鍵影格，還能設定運鏡、變焦等鏡頭運動。",
      "narrative.animation.5.heading": "使用圖像和影片",
      "narrative.animation.5.body":
        "將圖像或影片素材放置到時間軸上，與手繪的畫面組合在一起。",
      "narrative.animation.6.heading": "定格動畫也可以",
      "narrative.animation.6.body":
        "將圖像依序排列為影格，也能製作出類似定格動畫的作品。以手繪動畫為核心，可以組合運用多種多樣的表現方式。",

      "narrative.audio.1.heading": "讓畫面配合聲音動起來",
      "narrative.audio.1.body":
        "將音訊放置到時間軸上，可以調整音量以及淡入淡出效果。音訊片段上會淡淡地疊加顯示波形，方便一邊查看聲音強弱一邊調整位置。此外，打上時間戳記後，還能作為對嘴型或動作節奏的參考標記，配合聲音使用。",

      "narrative.editing.1.heading": "精益求精，直到完成為止。",
      "narrative.editing.1.body": "作畫之後的調整，也在NIARIM中完成。",
      "narrative.editing.2.heading": "圖層",
      "narrative.editing.2.body":
        "可以將線稿、顏色、背景等分開管理。用圖層資料夾整理，或用剪裁功能防止溢出。圖層的混合模式也十分豐富，透過色彩增值、濾色、覆蓋、加深、減淡等，營造光影效果。",
      "narrative.editing.3.heading": "讓動畫製作更有效率。",
      "narrative.editing.4.heading": "共用圖層",
      "narrative.editing.4.body":
        "一種可以在多個影格或場景中顯示相同內容的圖層。背景等固定不變的元素，不需要每個影格重新繪製。也可以將角色設為共用圖層，只把嘴巴分到一般圖層中。這樣角色本體保持不變，只需逐格重新繪製嘴巴，即可實現對嘴型效果。",
      "narrative.editing.5.heading": "自動上色",
      "narrative.editing.5.body":
        "根據線稿，使用預先為各部件設定好的顏色或網點紙自動分區上色。對於需要反覆繪製同一角色的手繪動畫來說，能大幅減輕上色負擔。同時支援漸層、描邊，以及讓顏色融入線稿的顏色描線。※自動上色並非使用生成式AI的功能，而是根據你設定的規則進行區域上色。",

      "narrative.advanced.1.heading": "讓日常創作更順暢。",
      "narrative.advanced.2.heading": "快速切換工具",
      "narrative.advanced.2.body":
        "註冊常用的筆刷和工具組合，只需一個按鈕即可切換。可以打造「線稿用」「上色用」「精修用」等專屬於自己的工作方式。",
      "narrative.advanced.3.heading": "我的最愛",
      "narrative.advanced.3.body":
        "將常用的筆刷、印章等加入我的最愛。需要的項目可以立即叫出。",
      "narrative.advanced.4.heading": "顏色選擇器",
      "narrative.advanced.4.body":
        "可在HSV與RGB之間切換來選取顏色。常用的配色組合可以儲存到調色盤中。",
      "narrative.advanced.5.heading": "用網點紙和印章，拓展表現力。",
      "narrative.advanced.6.heading": "網點紙",
      "narrative.advanced.6.body":
        "網點紙本身不帶有顏色資訊，因此會以目前選中的顏色繪製出網點紙的圖案。組合網點、線條等豐富多樣的圖案，來完成作品。",
      "narrative.advanced.7.heading": "印章",
      "narrative.advanced.7.body":
        "印章的圖像本身帶有顏色資訊。因此，無論色板目前選中的是什麼顏色，印章都會以其自身固有的顏色繪製。可以登錄效果線、背景圖案、小道具等，需要時立即放置。同時支援旋轉與縮放。",
      "narrative.advanced.8.heading": "像素模式",
      "narrative.advanced.8.body":
        "可以為筆刷、字型、印章套用像素模式。去除反鋸齒，呈現出清晰的像素畫風格。也可以用像素模式處理印章，將其作為像素風格的素材使用。",
      "narrative.advanced.9.heading": "繪圖濾鏡",
      "narrative.advanced.9.body":
        "可以為每個圖層套用濾鏡。模糊、銳化、USM銳化、色調曲線、色階、暗角、雜訊、復古動漫、老電視、螢幕風格、動漫風格、描邊、像素畫、魚眼鏡頭、質感變換、背景融入等等。此外，眼鏡斷層濾鏡還能重現透過不同度數鏡片觀察景物時產生的扭曲效果。",
      "narrative.advanced.10.heading": "特效濾鏡",
      "narrative.advanced.10.body":
        "這是一種可依影格或依場景套用的影像效果。由於可以一次處理多個影格，因此能為整部作品或某個場景統一加上相同的特效。疊加雜訊、下雨、讓畫面像隔著螢幕觀看的螢幕風格，以及能呈現全息或金屬般光澤的質感變換等特效，來完成整部作品的氛圍。想直接加工圖層，就用繪圖濾鏡；想為整個影格或場景增添特效，就用特效濾鏡。可依用途靈活選用。",

      "narrative.save.1.heading": "讓作品更輕量，創作更舒適。",
      "narrative.save.1.body":
        "在動畫製作中，影格數和圖層數越多，資料也會越大。NIARIM提供了多種輕量化機制，幫助你長期持續創作。",
      "narrative.save.2.heading": "畫質設定",
      "narrative.save.2.body":
        "除了可以從低畫質、中畫質、高畫質中選擇外，還支援自訂設定。可以根據裝置的容量和效能，細緻調整儲存方式、復原次數、洋蔥皮、傾斜偵測等各項參數。無論是想優先節省容量、想讓運作更輕快，還是想保留更多復原紀錄，都能依照自己的使用方式調整環境設定。",
      "narrative.save.3.heading": "自動儲存",
      "narrative.save.3.body":
        "開啟編輯器後可繼續上次的工作。如果作品檔案損毀，NIARIM 會從自動儲存復原。",
      "narrative.save.4.heading": "存檔槽",
      "narrative.save.4.body": "由自己選擇重要的狀態進行儲存。",
      "narrative.save.5.heading": "存檔樹",
      "narrative.save.5.body":
        "可以從已儲存的狀態中分支出去，嘗試不同的創作方向。當你想「回到這個時間點，嘗試另一種展開」時會非常方便。",
      "narrative.save.6.heading": "把作品傳送到另一台裝置。",
      "narrative.save.6.body":
        "將專案匯出為 .niashare 檔案，即可移到其他裝置或分享給他人。檔案一律包含專案本體。匯出時可分別選擇是否包含圖像、影片、音訊和字型。收到檔案後，可以將它複製為自己的專案。",
      "narrative.save.7.heading": "把整個環境，原封不動帶走。",
      "narrative.save.7.body":
        "透過.niatra轉移應用程式環境。更換新裝置時，可以使用.niatra格式的轉移功能。不僅是設定和素材，還能將筆刷、自動上色設定、主題和調色盤一併轉移，還可以選擇性地一併包含製作中的專案。想要轉移的項目可以透過核取方塊逐一選擇。",
      "narrative.save.8.body":
        "要傳遞作品，就用.niashare；要轉移創作環境，就用.niatra。可依用途靈活選用。",

      "narrative.workspace.1.heading": "打造屬於自己的創作環境。",
      "narrative.workspace.2.heading": "主題、外觀設定",
      "narrative.workspace.2.body":
        "可以將應用程式整體的主題和強調色自訂為自己喜歡的樣子。正因為是每天都要用的應用程式，才更要打造成自己用起來順手的樣子。",
      "narrative.workspace.3.heading": "工作區設定",
      "narrative.workspace.3.body":
        "提供PC/DeX模式切換等適合不同工作方式的設定。同時也支援左手模式。※左手模式僅在 PC/DeX 模式下可用。",
      "narrative.workspace.4.heading": "手勢設定",
      "narrative.workspace.4.body":
        "可以為雙指點按、三指點按、滑動、長按等手勢指定復原、重做、影格移動、滴管等操作。可以依照自己的使用習慣，自訂常用操作。",

      "narrative.export.1.heading": "讓你的作品被更多人看到",
      "narrative.export.1.body":
        "依用途從四種格式中選擇，匯出完成的動畫。要儲存單格影像，可從時間軸匯出 PNG 或 JPEG。",

      "narrative.premium.1.heading": "成為 Premium 會員，創作更自由。",
      "narrative.premium.1.body":
        "Premium 不僅能讓創作更舒適，發布作品也會更加輕鬆。",
      "narrative.premium.2.body": "NIARIM 片尾標記是 MP4、WebM 和 AVI 末尾的 5 秒標誌。片尾標記權益有效時，可依作品切換顯示。到期後仍保留作品的設定。GIF 不會加上片尾標記，而是在角落加入小尺寸的 NIARIM 圖示與應用程式名稱。",

      "narrative.community.1.heading": "作品廣場",
      "narrative.community.1.body":
        "一個任何人都可以輕鬆瀏覽NIARIM創作作品的地方。不需要登入即可瀏覽作品。",
      "narrative.community.2.heading": "依最新順序，查看最新作品",
      "narrative.community.2.body":
        "依最新發布順序查看剛剛上傳的作品。也許能在還未被大眾發現的作品中，找到你喜歡的那一部。",
      "narrative.community.3.heading": "從排行榜，看看現在的熱門作品",
      "narrative.community.3.body":
        "排行榜依每個期間內新增的書籤數或推薦數決定名次。每日為日本時間0時至24時，每週為週一0時至週日24時，每月為1日0時至月末24時，每年為1月1日0時至12月31日24時。期間內每新增一個書籤或推薦，名次都會即時變化，並在期間結束時確定最終名次。任務判定也以這一最終名次為準。累計為全部期間的總數。書籤數和推薦數都可以切換每日、每週、每月、每年和累計。在 YouTube 上設為不公開列出的作品也屬於排行榜的對象。",
      "narrative.community.4.heading": "依關鍵字搜尋",
      "narrative.community.4.body": "搜尋你感興趣的詞語，即可找到相關作品。",
      "narrative.community.5.heading": "依標籤瀏覽",
      "narrative.community.5.body":
        "可以從喜歡的類型或感興趣的主題標籤中尋找作品。既可以追蹤當下流行的內容，也可以深入挖掘自己喜歡的類型。搜尋得越多，就越能遇見還未曾了解過的作品。",
      "narrative.community.6.heading": "依作者尋找",
      "narrative.community.6.body":
        "發現喜歡的作品後，還可以查看該作者發布的其他作品。找到喜歡的作者，追蹤他們的新作品。",
      "narrative.community.7.heading": "發布你自己的作品吧。",
      "narrative.community.7.body":
        "只有從 NIARIM 匯出的影片才能發布到「作品廣場」：請從首頁的「作品一覽」（已匯出的作品）中選擇。讓別人看到你創作的作品。也許會有人喜歡並收藏它。免費會員每天最多可發布1部作品，Premium 會員每天最多可發布3部。創作完成後，不妨把它分享給某個人。",
      "narrative.community.8.heading": "登入也很簡單。",
      "narrative.community.8.body":
        "不需要註冊NIARIM專屬帳號。使用 Google 帳號登入後，即可發布及收藏作品。僅瀏覽作品則不需要登入。",
      "narrative.community.9.heading": "從人到作品。從作品到人。",
      "narrative.community.9.body":
        "看到別人的作品，萌生出新的靈感。發布自己創作的作品，又被別人看到。「我也想試著創作」的心情，會延續到下一部作品之中。你的作品，會成為某個人的心頭好。而看到這部作品的人，又會去創作全新的作品。",
    },
    ko: {
      "narrative.home.cta.heading": "실제로 애니메이션을 만들어 보자!",
      "narrative.home.cta.body":
        "그리고 싶다는 생각이 들면 바로 시작할 수 있습니다. 그림 한 장이든, 수십 장의 프레임을 사용한 작품이든. 손그림으로 움직인다. 키프레임으로 움직인다. 이미지와 소리를 조합한다. 마무리까지 신경 써서 나만의 작품으로 완성한다. 그리고 완성되면 “NIARIM 작품 광장”으로. 만들고, 공개하고, 발견하자. NIARIM으로 애니메이션을 만들어 보자!",

      "narrative.drawing.1.heading": "그리고 싶은 것을, 생각한 대로.",
      "narrative.drawing.1.body":
        "펜으로 그린다. 지운다. 칠한다. 선택한다. 변형한다. 필요한 도구를 자유자재로 사용하며 한 장의 그림을 완성해 갈 수 있습니다.",
      "narrative.drawing.2.heading": "나만의 그림 느낌을 만든다.",
      "narrative.drawing.2.body":
        "G펜·펜·에어브러시 등 브러시를 골라 쓰는 것뿐 아니라, 브러시 자체를 세밀하게 조정할 수 있습니다.",
      "narrative.drawing.3.heading": "브러시 설정",
      "narrative.drawing.3.body":
        "굵기나 불투명도는 물론, 페이드나 스트로크 감쇠, 혼색 등도 설정할 수 있습니다. 수채화처럼 색을 번지게 하거나, 선 끝을 갈라지게 할 수도 있습니다. 그리는 방식에 맞춰 자신만의 그림 느낌으로 조정할 수 있습니다.",
      "narrative.drawing.4.heading": "필압과 기울기에도 대응",
      "narrative.drawing.4.body":
        "펜 태블릿·펜 디스플레이에서는 필압과 기울기를 활용할 수 있습니다. 필압 곡선을 조정하면 약한 힘으로도 굵게 그릴 수 있도록 하는 등, 자신의 손버릇에 맞춰 그리는 느낌을 바꿀 수 있습니다. 대응하는 펜 버튼에는 지우개나 스포이트 같은 조작을 할당할 수도 있습니다.",

      "narrative.animation.1.heading": "손그림 애니메이션을 만들어 보자!",
      "narrative.animation.1.body":
        "한 장 한 장 그림을 그리고, 프레임을 쌓아간다. 어니언 스킨으로 앞뒤 프레임을 확인하며 움직임의 연결을 조정한다. 타임라인에서 프레임과 씬을 정리하고, 소리에 타이밍을 맞춰 그림을 움직인다. 그린 그림이 움직이기 시작하는 순간까지, NIARIM 하나로 완결됩니다.",
      "narrative.animation.3.heading":
        "손그림만이 아닙니다. 표현 방법은 하나가 아닙니다.",
      "narrative.animation.4.heading": "키프레임으로 움직인다",
      "narrative.animation.4.body":
        "레이어의 위치·확대축소·회전을 키프레임으로 지정. 키프레임 사이는 자동으로 보간되므로, 파츠를 움직인 모션 애니메이션도 만들 수 있습니다. 여러 레이어를 그룹화해 함께 움직일 수도 있습니다. 카메라 키프레임을 사용하면 팬이나 줌 같은 카메라 워크도 설정할 수 있습니다.",
      "narrative.animation.5.heading": "이미지나 동영상을 사용한다",
      "narrative.animation.5.body":
        "이미지나 동영상 소재를 타임라인에 배치해 손그림과 조합할 수 있습니다.",
      "narrative.animation.6.heading": "스톱모션도",
      "narrative.animation.6.body":
        "이미지를 프레임으로 나열하면 스톱모션 같은 작품도 제작할 수 있습니다. 손그림 애니메이션을 중심으로, 다양한 표현 방법을 조합할 수 있습니다.",

      "narrative.audio.1.heading": "소리에 타이밍을 맞춰 그림을 움직인다",
      "narrative.audio.1.body":
        "음성을 타임라인에 배치해 음량이나 페이드인·페이드아웃을 조정할 수 있습니다. 음성 클립에는 파형이 옅게 겹쳐 표시되어, 소리의 강약을 보면서 배치를 조정할 수 있습니다. 또한 타임스탬프를 찍으면 소리에 맞춘 립싱크나 움직임의 타이밍을 확인하는 표시로 사용할 수 있습니다.",

      "narrative.editing.1.heading": "마무리까지, 확실하게 신경 쓴다.",
      "narrative.editing.1.body": "그린 후의 조정도 NIARIM 안에서.",
      "narrative.editing.2.heading": "레이어",
      "narrative.editing.2.body":
        "선화·색·배경 등을 나누어 관리할 수 있습니다. 레이어 폴더로 정리하거나, 클리핑으로 삐져나오는 것을 방지할 수 있습니다. 레이어의 블렌드 모드도 다양하게 준비되어 있어, 곱하기·스크린·오버레이·더하기·빼기 등을 사용해 빛과 그림자를 표현할 수 있습니다.",
      "narrative.editing.3.heading": "애니메이션을 더 효율적으로.",
      "narrative.editing.4.heading": "공통 레이어",
      "narrative.editing.4.body":
        "여러 프레임이나 씬에서 같은 내용을 표시할 수 있는 레이어입니다. 배경 같은 고정된 요소를 매 프레임 다시 그릴 필요가 없습니다. 캐릭터를 공통 레이어로 하고, 입만 일반 레이어로 분리할 수도 있습니다. 캐릭터 본체는 그대로 표시하면서 입만 프레임마다 다시 그려 립싱크를 표현할 수도 있습니다.",
      "narrative.editing.5.heading": "자동 채색",
      "narrative.editing.5.body":
        "선화를 바탕으로, 미리 설정한 부위별 색이나 톤을 사용해 자동으로 나누어 칠합니다. 같은 캐릭터를 몇 번이고 그리는 손그림 애니메이션에서는 채색 부담을 크게 줄일 수 있습니다. 그러데이션이나 테두리, 선화에 자연스럽게 스며드는 색 트레이스에도 대응합니다. ※자동 채색은 생성형 AI를 사용한 기능이 아닙니다. 설정한 규칙에 따라 색을 나누어 칠합니다.",

      "narrative.advanced.1.heading": "평소 작업을 더 수월하게.",
      "narrative.advanced.2.heading": "빠른 전환 도구",
      "narrative.advanced.2.body":
        "자주 쓰는 브러시나 도구 조합을 등록해 버튼 하나로 전환. “선화용”, “채색용”, “마무리용” 등 나만의 작업 환경을 만들 수 있습니다.",
      "narrative.advanced.3.heading": "즐겨찾기",
      "narrative.advanced.3.body":
        "자주 쓰는 브러시나 스탬프 등을 즐겨찾기로 등록. 필요한 것만 바로 불러올 수 있습니다.",
      "narrative.advanced.4.heading": "색상 선택기",
      "narrative.advanced.4.body":
        "HSV와 RGB를 전환해 색을 선택. 자주 쓰는 색상 조합은 팔레트에 저장할 수 있습니다.",
      "narrative.advanced.5.heading": "톤과 스탬프로, 표현을 넓힌다.",
      "narrative.advanced.6.heading": "톤",
      "narrative.advanced.6.body":
        "톤은 색 정보를 가지고 있지 않기 때문에, 그때 지정한 색으로 톤의 무늬를 그릴 수 있습니다. 망점이나 라인 패턴 등 다양한 패턴을 조합해 작품을 완성할 수 있습니다.",
      "narrative.advanced.7.heading": "스탬프",
      "narrative.advanced.7.body":
        "스탬프는 이미지 자체가 색 정보를 가지고 있습니다. 그렇기 때문에 컬러칩에서 지정한 색과 관계없이 스탬프 고유의 색으로 그려집니다. 효과선·배경 패턴·소품 등을 등록해 필요할 때 바로 배치할 수 있습니다. 회전이나 확대축소에도 대응합니다.",
      "narrative.advanced.8.heading": "픽셀 모드",
      "narrative.advanced.8.body":
        "브러시·폰트·스탬프에 픽셀 모드를 적용할 수 있습니다. 안티에일리어싱을 제거해 또렷한 픽셀 아트풍 표현으로. 스탬프를 픽셀 모드로 가공해 픽셀 아트풍 소재로 사용할 수도 있습니다.",
      "narrative.advanced.9.heading": "그리기 필터",
      "narrative.advanced.9.body":
        "레이어별로 필터를 적용할 수 있습니다. 흐림, 샤프, 언샤프 마스크, 톤 커브, 레벨 보정, 비네트, 노이즈, 레트로 애니메, 브라운관, 모니터 화면, 애니메 스타일, 테두리, 픽셀 아트, 어안 렌즈, 질감 변경, 배경 어우러짐 등. 게다가 안경 렌즈 왜곡 필터에서는 렌즈 도수에 따라 렌즈 너머의 풍경이 어떻게 왜곡되어 보이는지를 재현할 수 있습니다.",
      "narrative.advanced.10.heading": "연출 필터",
      "narrative.advanced.10.body":
        "이쪽은 프레임이나 씬 단위로 적용할 수 있는 영상 효과입니다. 여러 프레임을 한 번에 처리할 수 있어, 작품 전체나 하나의 씬에 같은 연출을 더할 수도 있습니다. 노이즈나 비, 모니터 너머로 보는 듯한 질감을 내는 모니터 화면, 홀로그램이나 금속 같은 광택을 입히는 질감 변경 등의 연출을 겹쳐 작품 전체의 분위기를 완성할 수 있습니다. 레이어를 직접 가공하려면 그리기 필터. 프레임이나 씬 전체를 연출하려면 연출 필터. 용도에 맞춰 구분해 사용할 수 있습니다.",

      "narrative.save.1.heading": "작품을 가볍게. 제작을 쾌적하게.",
      "narrative.save.1.body":
        "애니메이션 제작에서는 프레임 수나 레이어 수가 늘어날수록 데이터도 커집니다. NIARIM에서는 오래도록 제작을 계속할 수 있도록 다양한 경량화 장치를 마련해 두었습니다.",
      "narrative.save.2.heading": "품질 설정",
      "narrative.save.2.body":
        "저품질·중품질·고품질 중에서 고를 수 있을 뿐만 아니라, 커스텀 설정에도 대응합니다. 저장 방식이나 실행 취소 횟수, 어니언 스킨, 기울기 감지 등을 기기의 용량이나 사양에 맞춰 세세하게 조정할 수 있습니다. “용량을 우선하고 싶다”, “동작을 가볍게 하고 싶다”, “실행 취소를 더 남기고 싶다”, 이런 사용 방식에 맞춰 자신의 환경을 조정할 수 있습니다.",
      "narrative.save.3.heading": "자동 저장",
      "narrative.save.3.body":
        "편집기를 열면 이전 작업을 이어서 할 수 있습니다. 작품 파일이 손상되면 자동 저장본에서 복구합니다.",
      "narrative.save.4.heading": "세이브 슬롯",
      "narrative.save.4.body": "중요한 상태를 스스로 골라 저장.",
      "narrative.save.5.heading": "세이브 트리",
      "narrative.save.5.body":
        "저장한 상태에서 갈라져 나와 다른 제작 패턴을 시도할 수 있습니다. “이 시점으로 돌아가 다른 전개를 시도해 보고 싶다” 할 때도 편리합니다.",
      "narrative.save.6.heading": "작품을, 다른 기기로.",
      "narrative.save.6.body":
        "프로젝트를 다른 기기로 옮기거나 다른 사람에게 공유하려면 .niashare 파일로 내보내세요. 프로젝트 자체는 항상 포함됩니다. 이미지, 동영상, 오디오, 글꼴은 유형별로 포함 여부를 선택할 수 있습니다. 받은 파일은 내 프로젝트로 복제해 사용할 수 있습니다.",
      "narrative.save.7.heading": "환경을 통째로, 이어받는다.",
      "narrative.save.7.body":
        ".niatra로 앱 환경을 이전. 새 기기로 바꿀 때는 .niatra 형식의 이전 기능을 사용할 수 있습니다. 설정이나 소재뿐 아니라 브러시·자동 채색 설정·테마·팔레트까지 한꺼번에 이전할 수 있으며, 제작 중인 프로젝트도 선택해서 포함할 수 있습니다. 이어받고 싶은 항목은 체크박스에서 개별적으로 선택할 수 있습니다.",
      "narrative.save.8.body":
        "작품을 넘겨줄 때는 .niashare. 제작 환경을 이어받을 때는 .niatra. 용도에 맞춰 구분해 사용할 수 있습니다.",

      "narrative.workspace.1.heading": "나에게 맞는 제작 환경으로.",
      "narrative.workspace.2.heading": "테마·외관 설정",
      "narrative.workspace.2.body":
        "앱 전체의 테마나 포인트 컬러를 취향대로 커스터마이즈할 수 있습니다. 매일 사용하는 앱이기에, 자신이 쓰기 편한 모습으로.",
      "narrative.workspace.3.heading": "작업 공간 설정",
      "narrative.workspace.3.body":
        "PC·DeX 모드 전환 등 작업 방식에 맞춘 설정을 준비했습니다. 왼손 모드에도 대응합니다. ※왼손 모드는 PC·DeX 모드 전용 기능입니다.",
      "narrative.workspace.4.heading": "제스처 설정",
      "narrative.workspace.4.body":
        "두 손가락 탭, 세 손가락 탭, 스와이프, 길게 누르기 등에 실행 취소·다시 실행·프레임 이동·스포이트 같은 조작을 할당할 수 있습니다. 자주 쓰는 조작을 자신의 손에 맞춰 커스터마이즈할 수 있습니다.",

      "narrative.export.1.heading": "만든 작품을, 더 널리 전하자",
      "narrative.export.1.body":
        "완성한 애니메이션은 용도에 맞게 네 가지 형식 중에서 선택해 내보낼 수 있습니다. 한 프레임만 이미지로 저장하려면 타임라인에서 PNG 또는 JPEG로 내보내세요.",

      "narrative.premium.1.heading": "프리미엄으로 더 자유롭게.",
      "narrative.premium.1.body":
        "프리미엄에서는 제작뿐 아니라 작품 공개도 한층 쾌적해집니다.",
      "narrative.premium.2.body": "NIARIM 엔드마크는 MP4, WebM, AVI 본편 끝에 붙는 5초 로고입니다. 엔드마크 혜택이 유효한 동안에는 작품별로 표시 여부를 바꿀 수 있습니다. 만료 후에도 작품의 설정은 저장되며, GIF에는 엔드마크 대신 모서리에 작은 NIARIM 아이콘과 앱 이름이 들어갑니다.",

      "narrative.community.1.heading": "NIARIM 작품 광장",
      "narrative.community.1.body":
        "NIARIM으로 만들어진 작품을 누구나 편하게 볼 수 있는 곳입니다. 로그인하지 않아도 작품을 볼 수 있습니다.",
      "narrative.community.2.heading": "최신순으로, 새로운 작품을 확인",
      "narrative.community.2.body":
        "막 게시된 작품을 최신순으로 확인. 아직 알려지지 않은 작품 중에서 당신 취향의 작품을 발견할 수 있을지도 모릅니다.",
      "narrative.community.3.heading": "랭킹으로, 지금 화제인 작품을 확인",
      "narrative.community.3.body":
        "랭킹은 각 기간에 새로 받은 북마크 수 또는 추천 수로 순위가 정해집니다. 데일리는 일본 시간 0시부터 24시, 주간은 월요일 0시부터 일요일 24시, 월간은 1일 0시부터 말일 24시, 연간은 1월 1일 0시부터 12월 31일 24시까지입니다. 기간 중에는 북마크나 추천이 추가될 때마다 순위가 바뀌고, 기간이 끝나는 시점의 순위로 확정됩니다. 미션 판정도 이 확정된 순위로 합니다. 누적은 전체 기간의 합계입니다. 북마크 수와 추천 수 모두 일간·주간·월간·연간·누적으로 전환할 수 있습니다. YouTube에서 일부 공개인 작품도 랭킹 대상입니다.",
      "narrative.community.4.heading": "키워드로 찾기",
      "narrative.community.4.body":
        "궁금한 단어로 검색하면 관련 작품을 찾을 수 있습니다.",
      "narrative.community.5.heading": "태그로 찾기",
      "narrative.community.5.body":
        "좋아하는 장르나 관심 있는 주제의 태그로 작품을 찾을 수 있습니다. 그때그때 유행하는 콘텐츠를 찾거나, 좋아하는 장르를 깊이 파고들 수도 있습니다. 검색할수록 아직 몰랐던 작품과의 만남이 넓어집니다.",
      "narrative.community.6.heading": "작가로 찾기",
      "narrative.community.6.body":
        "마음에 드는 작품을 발견하면, 그 작가가 공개한 다른 작품도 확인할 수 있습니다. 마음에 드는 작가를 찾아 새 작품을 계속 따라갈 수도 있습니다.",
      "narrative.community.7.heading": "당신의 작품을 게시해 보자.",
      "narrative.community.7.body":
        "NIARIM에서 내보낸 동영상만 “NIARIM 작품 광장”에 게시할 수 있습니다. 홈의 “작품 목록”(내보낸 작품)에서 골라 게시합니다. 자신의 작품을 누군가에게 보여준다. 누군가가 마음에 들어 북마크해 줄지도 모릅니다. 무료 회원은 하루 1작품까지. 프리미엄이라면 하루 3작품까지 게시할 수 있습니다. 작품을 만들었다면, 다음은 누군가에게 전해 보세요.",
      "narrative.community.8.heading": "로그인도 간단하게.",
      "narrative.community.8.body":
        "NIARIM 자체 회원 가입은 필요하지 않습니다. Google 계정으로 로그인하면 작품을 게시하고 북마크할 수 있습니다. 작품을 보기만 한다면 로그인이 필요 없습니다.",
      "narrative.community.9.heading": "사람에서 작품으로. 작품에서 사람으로.",
      "narrative.community.9.body":
        "누군가의 작품을 보고 새로운 아이디어가 태어난다. 만든 작품을 공개하고, 또 누군가가 그것을 본다. “나도 만들어 보고 싶다”는 그 마음이 다음 작품으로 이어져 갑니다. 당신의 작품이 누군가의 즐겨찾는 작품이 된다. 그리고 그 작품을 본 누군가가, 또 새로운 작품을 만든다.",
    },
    fr: {
      "narrative.home.cta.heading":
        "Passons à la pratique, créons une animation !",
      "narrative.home.cta.body":
        "Dès que l’envie de dessiner vous prend, vous pouvez commencer tout de suite. Que ce soit un seul dessin ou une œuvre construite à partir de dizaines d’images. Animez-la à la main. Animez-la avec des images clés. Combinez images et son. Peaufinez-la jusqu’au bout pour en faire une œuvre vraiment personnelle. Et une fois terminée, partagez-la dans la Place des œuvres. Créez, publiez, découvrez. Créons une animation avec NIARIM !",

      "narrative.drawing.1.heading":
        "Dessinez exactement ce que vous avez en tête.",
      "narrative.drawing.1.body":
        "Dessinez à la plume. Effacez. Remplissez. Sélectionnez. Transformez. Alternez entre les outils dont vous avez besoin pour finaliser une œuvre.",
      "narrative.drawing.2.heading":
        "Créez un ressenti de dessin qui vous ressemble.",
      "narrative.drawing.2.body":
        "Au-delà d’alterner entre pinceaux comme la plume G, la plume et l’aérographe, vous pouvez affiner les pinceaux eux-mêmes en détail.",
      "narrative.drawing.3.heading": "Réglages des pinceaux",
      "narrative.drawing.3.body":
        "Réglez bien sûr l’épaisseur et l’opacité, ainsi que le fondu, l’atténuation du trait, le mélange de couleurs, et plus encore. Fondez les couleurs entre elles comme à l’aquarelle, ou estompez l’extrémité d’un trait. Ajustez le ressenti de votre trait selon votre façon de dessiner.",
      "narrative.drawing.4.heading":
        "Prise en charge de la pression et de l’inclinaison",
      "narrative.drawing.4.body":
        "Les tablettes graphiques et écrans-tablettes permettent d’utiliser la pression et l’inclinaison. Ajustez la courbe de pression pour qu’un trait léger puisse quand même produire une ligne épaisse, en adaptant le ressenti du dessin à vos propres habitudes. Vous pouvez aussi assigner des actions comme la gomme ou la pipette aux boutons de votre stylet.",

      "narrative.animation.1.heading":
        "Créons une animation dessinée à la main !",
      "narrative.animation.1.body":
        "Dessinez une image à la fois et empilez les images. Grâce au papier calque, voyez les images précédentes et suivantes, et affinez la façon dont le mouvement s’enchaîne. Organisez images et scènes sur la timeline, et synchronisez les dessins avec le son. Du premier trait jusqu’au moment où ça bouge, tout se fait dans NIARIM.",
      "narrative.animation.3.heading":
        "Pas seulement dessiné à la main. Il y a plus d’une façon de s’exprimer.",
      "narrative.animation.4.heading": "Animer avec des images clés",
      "narrative.animation.4.body":
        "Définissez la position, l’échelle et la rotation d’un calque avec des images clés. Les images intermédiaires sont interpolées automatiquement, ce qui permet de créer une animation de mouvement en déplaçant des éléments. Vous pouvez aussi grouper plusieurs calques et les déplacer comme un seul. Les images clés de caméra permettent de configurer des mouvements de caméra comme des travellings et des zooms.",
      "narrative.animation.5.heading": "Utiliser des images et des vidéos",
      "narrative.animation.5.body":
        "Placez des images ou des vidéos sur la timeline et combinez-les avec votre dessin fait main.",
      "narrative.animation.6.heading": "Le stop motion aussi",
      "narrative.animation.6.body":
        "Disposez des images fixes en tant qu’images de l’animation pour créer aussi des œuvres de style stop motion. Avec l’animation dessinée à la main au cœur du processus, vous pouvez combiner un large éventail de techniques expressives.",

      "narrative.audio.1.heading": "Synchronisez vos dessins avec le son",
      "narrative.audio.1.body":
        "Placez un fichier audio sur la timeline et réglez le volume ainsi que les fondus d’entrée et de sortie. Chaque clip audio affiche une forme d’onde en surimpression légère, pour voir l’intensité du son tout en ajustant son placement. Vous pouvez aussi placer des horodatages comme repères pour vérifier la synchro labiale ou le timing des mouvements par rapport au son.",

      "narrative.editing.1.heading": "Peaufinez chaque détail, jusqu’à la fin.",
      "narrative.editing.1.body":
        "Les ajustements après le dessin se font aussi directement dans NIARIM.",
      "narrative.editing.2.heading": "Calques",
      "narrative.editing.2.body":
        "Gérez le trait, la couleur et les arrière-plans comme des calques séparés. Organisez-les en dossiers de calques, ou utilisez le masque d’écrêtage pour éviter les débordements. Un large éventail de modes de fusion est disponible aussi : utilisez produit, écran, incrustation, addition, soustraction et plus pour créer lumière et ombre.",
      "narrative.editing.3.heading": "Rendez l’animation plus efficace.",
      "narrative.editing.4.heading": "Calques communs",
      "narrative.editing.4.body":
        "Un calque qui affiche le même contenu sur plusieurs images ou scènes. Vous n’avez pas besoin de redessiner des éléments fixes comme les arrière-plans à chaque image. Vous pouvez même transformer un personnage en calque commun tout en gardant juste la bouche sur un calque normal — le personnage reste en place pendant que seule la bouche est redessinée image par image, ce qui donne une synchro labiale.",
      "narrative.editing.5.heading": "Remplissage automatique",
      "narrative.editing.5.body":
        "Colorie automatiquement chaque partie à partir du trait, en utilisant les couleurs et les trames que vous avez définies à l’avance. Pour une animation dessinée à la main où le même personnage est redessiné encore et encore, cela réduit considérablement la charge de coloriage. Prend aussi en charge les dégradés, les contours, et la trace de couleur, qui fond le trait dans les couleurs. Remarque : le remplissage automatique n’est pas une fonctionnalité d’IA générative. Il colorie selon des règles que vous définissez.",

      "narrative.advanced.1.heading":
        "Rendez votre travail quotidien plus fluide.",
      "narrative.advanced.2.heading": "Outils à changement rapide",
      "narrative.advanced.2.body":
        "Enregistrez des combinaisons de pinceaux et d’outils que vous utilisez souvent, et basculez entre eux d’un seul bouton. Construisez votre propre flux de travail pour le trait, la coloration, les finitions, et plus encore.",
      "narrative.advanced.3.heading": "Favoris",
      "narrative.advanced.3.body":
        "Enregistrez en favoris les pinceaux, tampons et autres que vous utilisez souvent. Rappelez instantanément exactement ce dont vous avez besoin.",
      "narrative.advanced.4.heading": "Sélecteur de couleur",
      "narrative.advanced.4.body":
        "Basculez entre TSV et RVB pour choisir une couleur. Enregistrez les couleurs que vous utilisez souvent dans une palette.",
      "narrative.advanced.5.heading":
        "Élargissez votre expression avec les trames et les tampons.",
      "narrative.advanced.6.heading": "Trames",
      "narrative.advanced.6.body":
        "Une trame ne porte aucune information de couleur propre, elle dessine donc son motif dans la couleur actuellement sélectionnée. Combinez motifs à points, motifs linéaires et plus pour finaliser votre œuvre.",
      "narrative.advanced.7.heading": "Tampons",
      "narrative.advanced.7.body":
        "L’image d’un tampon porte sa propre information de couleur. Cela signifie qu’il est dessiné dans les couleurs propres du tampon, quelle que soit la couleur sélectionnée sur la puce de couleur. Enregistrez des lignes d’effet, motifs d’arrière-plan, accessoires et plus, et placez-les instantanément dès que nécessaire. La rotation et la mise à l’échelle sont prises en charge aussi.",
      "narrative.advanced.8.heading": "Mode pixel",
      "narrative.advanced.8.body":
        "Appliquez le mode pixel aux pinceaux, polices et tampons. Il supprime l’anticrénelage pour un rendu pixel art net. Vous pouvez même traiter un tampon en mode pixel pour l’utiliser comme matériau de style pixel art.",
      "narrative.advanced.9.heading": "Filtres de dessin",
      "narrative.advanced.9.body":
        "Appliquez des filtres calque par calque. Flou, netteté, masque flou, courbe de tons, niveaux, vignettage, bruit, anime rétro, CRT, écran de moniteur, style anime, contour, pixel art, objectif fisheye, changement de texture, fondu avec l’arrière-plan, et plus. Le filtre de distorsion de lentille peut même reproduire la façon dont une scène se déforme lorsqu’elle est vue à travers des verres de différentes puissances.",
      "narrative.advanced.10.heading": "Filtres d’effet",
      "narrative.advanced.10.body":
        "Ce sont des effets visuels que vous pouvez appliquer par image ou par scène. Comme plusieurs images peuvent être traitées ensemble, vous pouvez ajouter le même effet sur une œuvre entière ou une seule scène. Superposez des effets comme le bruit, la pluie, l’écran de moniteur (une image vue à travers un écran) ou le changement de texture, qui donne un éclat holographique ou métallique, pour finaliser l’ambiance de toute l’œuvre. Utilisez un filtre de dessin quand vous voulez travailler directement sur un calque ; utilisez un filtre d’effet quand vous voulez mettre en scène une image ou une scène entière. Choisissez celui qui convient à ce que vous faites.",

      "narrative.save.1.heading":
        "Gardez votre travail léger. Continuez à créer confortablement.",
      "narrative.save.1.body":
        "Dans la production d’animation, les données grossissent à mesure que le nombre d’images et de calques augmente. NIARIM fournit toute une série de mécanismes pour vous aider à créer sur la durée.",
      "narrative.save.2.heading": "Réglages de qualité",
      "narrative.save.2.body":
        "Choisissez entre qualité basse, moyenne ou haute, ou utilisez un réglage personnalisé. Ajustez finement des éléments comme la méthode de sauvegarde, le nombre d’annulations, le papier calque et la détection d’inclinaison pour correspondre au stockage et aux caractéristiques de votre appareil. Que vous souhaitiez privilégier l’espace de stockage, rendre l’application plus légère, ou conserver plus d’historique d’annulation, vous pouvez ajuster votre propre environnement en conséquence.",
      "narrative.save.3.heading": "Sauvegarde automatique",
      "narrative.save.3.body":
        "En ouvrant l’éditeur, vous reprenez là où vous en étiez. Si le fichier du projet est endommagé, NIARIM le récupère depuis une sauvegarde automatique.",
      "narrative.save.4.heading": "Emplacements de sauvegarde",
      "narrative.save.4.body":
        "Choisissez vous-même les états importants et enregistrez-les.",
      "narrative.save.5.heading": "Arbre de sauvegardes",
      "narrative.save.5.body":
        "Ramifiez-vous à partir d’un état sauvegardé pour essayer une direction créative différente. C’est pratique chaque fois que vous pensez : « je veux revenir à ce point et essayer autre chose ».",
      "narrative.save.6.heading":
        "Envoyez votre travail vers un autre appareil.",
      "narrative.save.6.body":
        "Exportez votre projet au format .niashare pour le transférer sur un autre appareil ou le partager. Le fichier contient toujours le projet. À l’export, vous pouvez choisir séparément d’inclure les images, les vidéos, les fichiers audio et les polices. Vous pouvez dupliquer un fichier .niashare reçu pour en faire votre propre projet.",
      "narrative.save.7.heading":
        "Emportez toute votre configuration avec vous.",
      "narrative.save.7.body":
        "Utilisez .niatra pour migrer votre environnement d’application. Lors du passage à un nouvel appareil, la fonction de transfert .niatra s’en charge. Au-delà des réglages et des éléments, vous pouvez migrer pinceaux, réglages de remplissage automatique, thèmes, et palettes, tous ensemble, et inclure en option des projets en cours. Choisissez exactement quels éléments transférer à l’aide de cases à cocher.",
      "narrative.save.8.body":
        "Utilisez .niashare pour transmettre une œuvre ; utilisez .niatra pour transférer votre environnement de production. Choisissez celui qui correspond à votre besoin.",

      "narrative.workspace.1.heading":
        "Un espace de travail qui vous correspond.",
      "narrative.workspace.2.heading": "Réglages de thème et d’apparence",
      "narrative.workspace.2.body":
        "Personnalisez le thème général et la couleur d’accent de l’application à votre goût. C’est une application que vous utilisez tous les jours, alors donnez-lui l’apparence qui vous convient.",
      "narrative.workspace.3.heading": "Réglages de l’espace de travail",
      "narrative.workspace.3.body":
        "Passez en mode PC/DeX et ajustez les réglages selon votre style de travail. Le mode gaucher est pris en charge aussi. Remarque : le mode gaucher est une fonctionnalité exclusive au mode PC/DeX.",
      "narrative.workspace.4.heading": "Réglages de gestes",
      "narrative.workspace.4.body":
        "Assignez des actions comme annuler, rétablir, navigation d’image ou pipette à l’appui à deux doigts, à l’appui à trois doigts, au glissement, à l’appui long, et plus. Personnalisez les gestes que vous utilisez souvent selon votre propre main.",

      "narrative.export.1.heading":
        "Partagez votre travail avec plus de monde.",
      "narrative.export.1.body":
        "Choisissez parmi quatre formats pour exporter votre animation. Pour enregistrer une seule image, exportez-la depuis la timeline au format PNG ou JPEG.",

      "narrative.premium.1.heading": "Plus de liberté avec Premium.",
      "narrative.premium.1.body":
        "Premium rend non seulement la création, mais aussi la publication de votre travail, encore plus confortable.",
      "narrative.premium.2.body": "La marque de fin NIARIM est un logo de cinq secondes ajouté à la fin des exports MP4, WebM et AVI. Tant que l’avantage de la marque de fin est actif, vous pouvez l’afficher ou la masquer pour chaque projet. Le réglage du projet est conservé après expiration. Les GIF portent à la place une petite icône NIARIM et le nom de l’application dans un coin.",

      "narrative.community.1.heading": "Place des œuvres",
      "narrative.community.1.body":
        "Un endroit où tout le monde peut parcourir librement les œuvres créées avec NIARIM. Vous pouvez consulter les œuvres sans vous connecter.",
      "narrative.community.2.heading": "Découvrez les œuvres les plus récentes",
      "narrative.community.2.body":
        "Consultez les œuvres fraîchement publiées, des plus récentes aux plus anciennes. Vous pourriez trouver quelque chose que vous adorez parmi des œuvres que personne n’a encore découvertes.",
      "narrative.community.3.heading":
        "Découvrez ce qui fait tendance dans les classements",
      "narrative.community.3.body":
        "Les classements sont basés sur le nombre de nouveaux favoris ou de nouvelles recommandations ajoutés pendant chaque période. Le classement quotidien va de 00 h 00 à 24 h 00 (heure du Japon), l’hebdomadaire du lundi 00 h 00 au dimanche 24 h 00, le mensuel du 1er à 00 h 00 au dernier jour du mois à 24 h 00, et l’annuel du 1er janvier à 00 h 00 au 31 décembre à 24 h 00. Les classements évoluent en temps réel à chaque nouveau favori ou recommandation et sont figés à la fin de chaque période. Les missions sont jugées sur ces classements finaux. Le total cumule tout ce qui a été reçu. Les favoris comme les recommandations peuvent être affichés en quotidien, hebdomadaire, mensuel, annuel ou total. Les œuvres non répertoriées sur YouTube sont aussi incluses dans les classements.",
      "narrative.community.4.heading": "Rechercher par mot-clé",
      "narrative.community.4.body":
        "Recherchez un mot qui vous intrigue pour trouver des œuvres associées.",
      "narrative.community.5.heading": "Parcourir par tag",
      "narrative.community.5.body":
        "Parcourez les œuvres par genre ou par tag pour un thème qui vous intéresse. Découvrez ce qui est tendance en ce moment, ou approfondissez votre genre préféré. Plus vous cherchez, plus vous tomberez sur des œuvres dont vous ignoriez l’existence.",
      "narrative.community.6.heading": "Trouver des œuvres par créateur",
      "narrative.community.6.body":
        "Trouvez une œuvre que vous aimez, et vous pouvez découvrir aussi les autres œuvres publiées par son créateur. Trouvez un créateur favori et suivez-le à mesure qu’il publie de nouvelles œuvres.",
      "narrative.community.7.heading": "Publiez votre propre œuvre.",
      "narrative.community.7.body":
        "Seules les vidéos exportées depuis NIARIM peuvent être publiées dans la Place des œuvres : choisissez-en une dans « Œuvres » sur l’accueil (vos œuvres exportées). Laissez quelqu’un d’autre voir ce que vous avez créé. Quelqu’un pourrait l’adorer au point de la mettre en favori. Les membres gratuits peuvent publier jusqu’à 1 œuvre par jour ; les membres Premium jusqu’à 3. Une fois que vous avez créé quelque chose, il est temps de le partager avec quelqu’un.",
      "narrative.community.8.heading": "La connexion reste simple, elle aussi.",
      "narrative.community.8.body":
        "Il n’y a pas de compte NIARIM séparé à créer. Connectez-vous avec un compte Google pour publier des œuvres et les ajouter à vos favoris. Vous n’avez pas besoin de vous connecter du tout pour simplement parcourir.",
      "narrative.community.9.heading":
        "Des personnes vers les œuvres. Des œuvres vers les personnes.",
      "narrative.community.9.body":
        "Voyez l’œuvre de quelqu’un, et une nouvelle idée naît. Publiez ce que vous avez créé, et quelqu’un d’autre le voit à son tour. Ce sentiment de « j’ai envie d’essayer de créer aussi » se prolonge dans l’œuvre suivante. Votre œuvre devient le favori de quelqu’un. Et celui qui l’a vue va à son tour créer quelque chose de nouveau.",
    },
    es: {
      "narrative.home.cta.heading": "¡Vamos a hacer una animación de verdad!",
      "narrative.home.cta.body":
        "En cuanto te den ganas de dibujar, puedes empezar enseguida. Ya sea un solo dibujo o una obra hecha con decenas de fotogramas. Anímala a mano. Anímala con fotogramas clave. Combina imágenes y sonido. Púlela hasta el final y hazla verdaderamente tuya. Y una vez terminada, llévala a la Plaza de Obras. Crea, publica, descubre. ¡Hagamos una animación con NIARIM!",

      "narrative.drawing.1.heading":
        "Dibuja exactamente lo que tienes en mente.",
      "narrative.drawing.1.body":
        "Dibuja con la pluma. Borra. Rellena. Selecciona. Transforma. Alterna entre las herramientas que necesitas para terminar una obra.",
      "narrative.drawing.2.heading": "Crea un trazo que sea tuyo.",
      "narrative.drawing.2.body":
        "Además de alternar entre pinceles como la plumilla G, la pluma y el aerógrafo, puedes ajustar los pinceles mismos con precisión.",
      "narrative.drawing.3.heading": "Ajustes de pincel",
      "narrative.drawing.3.body":
        "Ajusta el grosor y la opacidad, por supuesto, además del desvanecido, la atenuación del trazo, la mezcla de color y más. Combina colores como en acuarela, o desvanece el extremo de una línea. Ajusta la sensación de tu trazo según tu forma de dibujar.",
      "narrative.drawing.4.heading": "Compatible con presión e inclinación",
      "narrative.drawing.4.body":
        "Las tabletas gráficas y las pantallas con lápiz permiten usar presión e inclinación. Ajusta la curva de presión para que un toque suave siga dibujando una línea gruesa, adaptando la sensación de dibujo a tus propios hábitos. También puedes asignar acciones como la goma de borrar o el cuentagotas a los botones de tu lápiz.",

      "narrative.animation.1.heading":
        "¡Hagamos una animación dibujada a mano!",
      "narrative.animation.1.body":
        "Dibuja una imagen a la vez y apila los fotogramas. Revisa el papel cebolla para ver los fotogramas anterior y siguiente, y ajusta cómo se conecta el movimiento. Organiza fotogramas y escenas en la línea de tiempo, y sincroniza los dibujos con el sonido. Desde el primer trazo hasta el momento en que se mueve, todo se hace en NIARIM.",
      "narrative.animation.3.heading":
        "No solo a mano. Hay más de una forma de expresarte.",
      "narrative.animation.4.heading": "Animar con fotogramas clave",
      "narrative.animation.4.body":
        "Define la posición, escala y rotación de una capa con fotogramas clave. Los fotogramas intermedios se interpolan automáticamente, así que puedes crear animación de movimiento moviendo partes. También puedes agrupar varias capas y moverlas como una sola. Los fotogramas clave de cámara permiten configurar movimientos de cámara como paneos y zooms.",
      "narrative.animation.5.heading": "Usa imágenes y vídeo",
      "narrative.animation.5.body":
        "Coloca material de imagen o vídeo en la línea de tiempo y combínalo con tu arte dibujado a mano.",
      "narrative.animation.6.heading": "Stop motion, también",
      "narrative.animation.6.body":
        "Organiza imágenes como fotogramas para crear también obras al estilo stop motion. Con la animación dibujada a mano en su núcleo, puedes combinar una amplia variedad de técnicas expresivas.",

      "narrative.audio.1.heading": "Sincroniza tus dibujos con el sonido",
      "narrative.audio.1.body":
        "Coloca audio en la línea de tiempo y ajusta el volumen y los fundidos de entrada y salida. Cada clip de audio muestra una forma de onda superpuesta tenue, para que puedas ver la intensidad del sonido mientras ajustas su posición. También puedes colocar marcas de tiempo como marcadores para verificar la sincronización labial o el timing del movimiento con el sonido.",

      "narrative.editing.1.heading":
        "Perfecciona cada detalle, hasta el final.",
      "narrative.editing.1.body":
        "Los ajustes después de dibujar también se hacen dentro de NIARIM.",
      "narrative.editing.2.heading": "Capas",
      "narrative.editing.2.body":
        "Gestiona el trazo, el color y los fondos como capas separadas. Organízalas en carpetas de capas, o usa el recorte para evitar que el trazo se salga. También hay una amplia variedad de modos de fusión disponibles: usa multiplicar, pantalla, superponer, suma, resta y más para crear luces y sombras.",
      "narrative.editing.3.heading": "Haz la animación más eficiente.",
      "narrative.editing.4.heading": "Capas comunes",
      "narrative.editing.4.body":
        "Una capa que muestra el mismo contenido en varios fotogramas o escenas. No necesitas volver a dibujar elementos fijos como los fondos en cada fotograma. Incluso puedes convertir un personaje en una capa común mientras dejas solo la boca en una capa normal: el personaje permanece igual mientras solo la boca se redibuja fotograma a fotograma, logrando así la sincronización labial.",
      "narrative.editing.5.heading": "Relleno automático",
      "narrative.editing.5.body":
        "Colorea automáticamente cada parte usando los colores y tonos que definiste de antemano, a partir del dibujo lineal. Para animación dibujada a mano donde el mismo personaje se dibuja una y otra vez, esto reduce enormemente la carga de coloreado. También admite degradados, contornos y trazado de color que se funde con el dibujo lineal. Nota: el relleno automático no es una función de IA generativa. Colorea según reglas que tú defines.",

      "narrative.advanced.1.heading": "Haz tu trabajo diario más fluido.",
      "narrative.advanced.2.heading": "Herramientas de cambio rápido",
      "narrative.advanced.2.body":
        "Registra combinaciones de pinceles y herramientas que usas a menudo, y alterna entre ellas con un solo botón. Crea tu propio flujo de trabajo para dibujo lineal, coloreado, retoques finales y más.",
      "narrative.advanced.3.heading": "Favoritos",
      "narrative.advanced.3.body":
        "Registra como favoritos los pinceles, sellos y más que usas a menudo. Recupera al instante justo lo que necesitas.",
      "narrative.advanced.4.heading": "Selector de color",
      "narrative.advanced.4.body":
        "Alterna entre HSV y RGB para elegir un color. Guarda los colores que usas a menudo en una paleta.",
      "narrative.advanced.5.heading":
        "Amplía tu expresión con tramas y sellos.",
      "narrative.advanced.6.heading": "Tramas",
      "narrative.advanced.6.body":
        "Una trama no lleva información de color propia, así que dibuja su patrón en el color que tengas seleccionado en ese momento. Combina patrones de puntos, patrones de líneas y más para terminar tu obra.",
      "narrative.advanced.7.heading": "Sellos",
      "narrative.advanced.7.body":
        "La imagen de un sello lleva su propia información de color. Eso significa que se dibuja con los colores propios del sello, sin importar lo que esté seleccionado en la muestra de color. Registra líneas de efecto, patrones de fondo, accesorios y más, y colócalos al instante cuando los necesites. La rotación y el escalado también son compatibles.",
      "narrative.advanced.8.heading": "Modo píxel",
      "narrative.advanced.8.body":
        "Aplica el modo píxel a pinceles, fuentes y sellos. Elimina el suavizado para lograr un look de pixel art nítido. Incluso puedes procesar un sello en modo píxel para usarlo como material de estilo pixel art.",
      "narrative.advanced.9.heading": "Filtros de dibujo",
      "narrative.advanced.9.body":
        "Aplica un filtro a cada capa. Desenfoque, nitidez, máscara de enfoque, curva de tonos, niveles, viñeta, ruido, anime retro, tubo de rayos catódicos, pantalla de monitor, estilo anime, contorno, pixel art, lente ojo de pez, cambio de textura, mimetismo de fondo, y más. Además, el filtro Distorsión de lente puede reproducir cómo se distorsiona el paisaje visto a través de una lente según su graduación.",
      "narrative.advanced.10.heading": "Filtros de efecto",
      "narrative.advanced.10.body":
        "Estos son efectos visuales que puedes aplicar por fotograma o por escena. Como se pueden procesar varios fotogramas juntos, puedes añadir el mismo efecto a toda una obra o a una sola escena. Superpón efectos como ruido, lluvia, la pantalla de monitor (una imagen vista a través de una pantalla) o el cambio de textura, que envuelve la imagen en un brillo holográfico o metálico, para terminar el ambiente de toda la pieza. Usa un filtro de dibujo cuando quieras trabajar directamente sobre una capa; usa un filtro de efecto cuando quieras dirigir un fotograma o una escena completa. Elige el que se ajuste a lo que estás haciendo.",

      "narrative.save.1.heading":
        "Mantén tu trabajo ligero. Sigue creando cómodamente.",
      "narrative.save.1.body":
        "En la producción de animación, los datos crecen a medida que aumentan los fotogramas y las capas. NIARIM ofrece una variedad de mecanismos para ayudarte a seguir creando a largo plazo.",
      "narrative.save.2.heading": "Ajustes de calidad",
      "narrative.save.2.body":
        "Elige entre calidad baja, media o alta, o usa un ajuste personalizado. Ajusta con precisión cosas como el método de guardado, el número de deshacer, el papel cebolla y la detección de inclinación para adaptarse al almacenamiento y las especificaciones de tu dispositivo. Ya sea que quieras priorizar el espacio de almacenamiento, aligerar el rendimiento o conservar más historial de deshacer, puedes ajustar tu propio entorno para que se adapte.",
      "narrative.save.3.heading": "Guardado automático",
      "narrative.save.3.body":
        "Al abrir el editor, retomas el trabajo donde lo dejaste. Si el archivo del proyecto está dañado, NIARIM lo recupera desde un guardado automático.",
      "narrative.save.4.heading": "Ranuras de guardado",
      "narrative.save.4.body":
        "Elige tú mismo los estados importantes y guárdalos.",
      "narrative.save.5.heading": "Árbol de guardado",
      "narrative.save.5.body":
        "Ramifícate desde un estado guardado para probar una dirección creativa diferente. Es útil cada vez que piensas: «quiero volver a este punto y probar algo distinto».",
      "narrative.save.6.heading": "Envía tu trabajo a otro dispositivo.",
      "narrative.save.6.body":
        "Exporta tu proyecto en formato .niashare para llevarlo a otro dispositivo o compartirlo. El archivo siempre incluye el proyecto. Al exportar puedes elegir por separado si incluyes las imágenes, los vídeos, el audio y las fuentes. Puedes duplicar un archivo .niashare recibido como proyecto propio.",
      "narrative.save.7.heading": "Llévate toda tu configuración contigo.",
      "narrative.save.7.body":
        "Usa .niatra para migrar tu entorno de aplicación. Al cambiar a un dispositivo nuevo, la función de transferencia .niatra te cubre. Más allá de ajustes y materiales, puedes migrar pinceles, ajustes de relleno automático, temas, y paletas, todo junto, e incluir opcionalmente proyectos en curso. Elige exactamente qué elementos transferir usando casillas de verificación.",
      "narrative.save.8.body":
        "Usa .niashare para entregar una obra; usa .niatra para transferir tu entorno de producción. Elige el que se ajuste a lo que necesitas.",

      "narrative.workspace.1.heading": "Un espacio de trabajo a tu medida.",
      "narrative.workspace.2.heading": "Ajustes de tema y apariencia",
      "narrative.workspace.2.body":
        "Personaliza el tema general y el color de acento de la app a tu gusto. Es una app que usas todos los días, así que dale el aspecto que te funcione.",
      "narrative.workspace.3.heading": "Ajustes del espacio de trabajo",
      "narrative.workspace.3.body":
        "Cambia entre el modo PC/DeX y ajusta la configuración según tu estilo de trabajo. El modo zurdo también es compatible. Nota: el modo zurdo es una función exclusiva del modo PC/DeX.",
      "narrative.workspace.4.heading": "Ajustes de gestos",
      "narrative.workspace.4.body":
        "Asigna acciones como deshacer, rehacer, navegación de fotogramas o el cuentagotas al toque con dos dedos, toque con tres dedos, deslizar, mantener presionado, y más. Personaliza los gestos que usas a menudo según tu propia mano.",

      "narrative.export.1.heading": "Comparte tu trabajo con más gente.",
      "narrative.export.1.body":
        "Elige entre cuatro formatos para exportar tu animación. Para guardar un solo fotograma, expórtalo desde la línea de tiempo en PNG o JPEG.",

      "narrative.premium.1.heading": "Más libertad con Premium.",
      "narrative.premium.1.body":
        "Premium hace que no solo crear, sino también publicar tu trabajo, sea aún más cómodo.",
      "narrative.premium.2.body": "La marca final de NIARIM dura cinco segundos y se añade a MP4, WebM y AVI. Mientras la ventaja de la marca final esté activa, puedes mostrarla u ocultarla por proyecto. El ajuste se conserva al caducar. Los GIF llevan en su lugar un pequeño icono de NIARIM y el nombre de la aplicación en una esquina.",

      "narrative.community.1.heading": "Plaza de Obras",
      "narrative.community.1.body":
        "Un lugar donde cualquiera puede navegar tranquilamente las obras hechas con NIARIM. Puedes ver las obras sin iniciar sesión.",
      "narrative.community.2.heading": "Descubre lo más nuevo primero",
      "narrative.community.2.body":
        "Revisa las obras recién publicadas en orden de más recientes primero. Podrías encontrar algo que ames entre obras que nadie ha descubierto todavía.",
      "narrative.community.3.heading":
        "Descubre lo que es tendencia en las clasificaciones",
      "narrative.community.3.body":
        "Las clasificaciones se basan en el número de marcadores o recomendaciones nuevos añadidos en cada periodo. La diaria va de 00:00 a 24:00 (hora de Japón), la semanal del lunes 00:00 al domingo 24:00, la mensual del día 1 a las 00:00 al último día del mes a las 24:00, y la anual del 1 de enero a las 00:00 al 31 de diciembre a las 24:00. Las clasificaciones cambian en tiempo real con cada marcador o recomendación nuevos y se fijan al final de cada periodo. Las misiones se juzgan con estas clasificaciones finales. El total suma todo lo recibido. Tanto los marcadores como las recomendaciones se pueden ver por día, semana, mes, año o en total. Las obras no listadas en YouTube también entran en las clasificaciones.",
      "narrative.community.4.heading": "Busca por palabra clave",
      "narrative.community.4.body":
        "Busca una palabra que te interese para encontrar obras relacionadas.",
      "narrative.community.5.heading": "Explora por etiqueta",
      "narrative.community.5.body":
        "Explora obras por género o por una etiqueta de un tema que te interese. Descubre lo que está de moda ahora, o profundiza en tu género favorito. Cuanto más busques, más te encontrarás con obras que no sabías que existían.",
      "narrative.community.6.heading": "Encuentra obras por creador",
      "narrative.community.6.body":
        "Encuentra una obra que te guste, y podrás revisar también las demás obras que su creador ha publicado. Encuentra un creador favorito y síguelo a medida que publica nuevas obras.",
      "narrative.community.7.heading": "Publica tu propia obra.",
      "narrative.community.7.body":
        "Solo los vídeos exportados desde NIARIM se pueden publicar en la Plaza de Obras: elige uno en «Obras» de Inicio (tus obras exportadas). Deja que alguien más vea lo que creaste. Alguien podría amarla tanto que la guarde en sus marcadores. Los miembros gratuitos pueden publicar hasta 1 obra al día; los miembros Premium hasta 3. Una vez que has creado algo, es hora de compartirlo con alguien.",
      "narrative.community.8.heading": "Iniciar sesión también es simple.",
      "narrative.community.8.body":
        "No hay una cuenta NIARIM separada que crear. Inicia sesión con una cuenta de Google para publicar obras y usar los marcadores. No necesitas iniciar sesión en absoluto solo para explorar.",
      "narrative.community.9.heading":
        "De las personas a las obras. De las obras a las personas.",
      "narrative.community.9.body":
        "Ve la obra de alguien, y nace una nueva idea. Publica lo que creaste, y alguien más lo ve a su vez. Esa sensación de «yo también quiero intentar crear algo» se traslada a la siguiente obra. Tu obra se convierte en la favorita de alguien. Y quien la vio pasa a crear algo nuevo por su cuenta.",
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
