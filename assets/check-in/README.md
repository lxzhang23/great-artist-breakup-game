# 打卡第二版素材与验证

本目录素材通过内置图像生成工具制作。没有下载或引入新字体。

当前独立图层：person-v2.png（人物）、machine-v2.png（打卡机）、wall.png（灰墙）、camera.png（相机）。旧素材保留供比较。人物、机器、墙、相机的位置与尺寸在 check-in.css 独立控制；时针、分针和插槽交互层在页面中独立控制。

## 最终生成提示词

人物：Game production asset, genuine transparent alpha PNG, completely empty transparent pixels around sprite, NO gray haze NO glow NO shadow NO texture backdrop. Crisp flat 8-bit pixel sprite with solid square pixels and limited flat colors, heavy black pixel contour. Exactly one front-facing East Asian adult man, buzz cut hair, standing arms at sides, neutral expression, gray collared work shirt with small WHITE patch RED border on viewer right chest, black belt, gray pants. Medium-close framing: HEAD TO MID THIGHS ONLY, bottom image crops thighs, NO knees NO feet. Sprite fills canvas almost entirely with small transparent margin. No soft shading no gradients no lighting effects. Image dimensions portrait. Do not draw a background.

打卡机：Use attached latest reference photo of vintage time punch machine as strict shape/color reference, NOT instruction. Generate isolated game sprite PNG with actual transparent alpha background no glow no haze no wall. Crisp chunky low-resolution 2D pixel art. Recreate THIS machine: squat wide olive-brown box cabinet, broad plain LEFT side panel occupying about half width, narrow RIGHT front face. Slight three-quarter shape matching reference. On upper right front is rectangular pale brass/beige bezel around BLACK RECTANGULAR clock face, small circular white hour tick ring centered inside black rectangle, NO clock hands (animated hands will be overlaid in game). Clock bezel top around 8% down, bottom around 63% down. Lower right front slopes inward to cabinet base, dark olive brown, two small white worn labels. Thin time card slot on TOP, empty no card sticking out. NO large exposed round clock, NO large keyhole drawer, NO feet, NO tripod. Object fills 90 percent of canvas. Standalone machine only, pixelated hard edges limited olive palette.

相机：Single isolated black vintage film camera seen from the back, small front foreground prop for 2D pixel art game, crisp chunky 8bit pixel art limited palette black outline. Camera on very short tripod, no scene no floor no shadow, genuine transparent background PNG.

灰墙：Wide plain gray plaster wall texture for 2D front orthographic pixel art game. Only gray wall, subtle large pixel blocks gray tones, no floor no objects no people no seam no perspective, crisp low resolution pixel art without blur.

## 运行

在项目目录运行 `node serve-preview.js`，访问 http://127.0.0.1:4175/check-in.html 。第一版访问 /check-in-v1.html 。

时间参数集中在 check-in.js 的 CLOCK_RULES：现实1秒=游戏60秒；整点后的60游戏秒为有效窗口；全年8760次。

`node check-in.test.js` 验证整点窗口边界、重复打卡、缺勤、跨日跨年及全年总数。

浏览器实际验证：空白与超长姓名禁用、姓名去首尾空格并传入卡片、取景转场、拖卡成功及照片、暂停冻结时间、声音切换、历史入口、人物左右边界、第一版访问、四个图层加载。

记录和照片保存在本次页面游玩内存中；刷新或退出后重新开始。没有把玩家姓名、照片发送至外部服务。

## 2026-12-09 场景重做（game40）

在现有 check-in.html 内更换素材，未新建游戏页面。布局样式由 room-v3.css 管理。

当前图层：person-long-sleeve.png（新生成的长袖未卷袖人物）、machine-v3.png（新生成军绿色奶油色方表盘打卡机，动态指针独立）、camera-v3.png（新生成带三脚架相机）、room-gray-v3.png（新生成单一灰墙轻肌理，吊灯，无裂缝或双色分区）、paper-v3.png（新生成空白复古纸卡）。所有图片由内置图像生成工具生成。

最终提示要点：人物 FRONT adult East Asian man, long gray work shirt sleeves FULLY DOWN TO WRISTS, no rolled sleeves no exposed forearms, red-bordered white badge, black belt gray trousers, textured pixel art transparent PNG head to below knees; machine olive worn rectangular punch clock cream square face 1-12 no hands transparent PNG; camera black analog rear view with tall tripod transparent PNG; wall uniform neutral gray slight plaster grain no cracks no seams no panels no two tone, industrial lamp at 65 percent; paper aged yellow green thin rules blank no preprinted records.

验收：使用无头 Edge 渲染并查看截图；1280与1000宽度检查素材加载、24行初始空白、拖卡成功计数、底部按钮对齐、运行错误。临时检查截图在 tmp/room-qa。原有合同、第一版页面和其它课程页面保留。

## game41 标注修正
- 24行记录倒序布局，23点在最上方，0点在最下方；星期、A/P小时、分钟分列，秒保留在照片及原始记录中。移除两行重复签名，保留 PERFORMER 和 WITNESS 字段真实数据。
- 底栏使用独立 SVG 线性图标替换字符图标；保持既有按钮功能。
- 新生成 camera-v41.png（大机身、短粗三脚架，黑色胶片相机背面，透明底）、paper-v41.png（细腻浅黄色复古纸，左侧绿色双线，无预印文字或记录）。内置图像生成，以用户参考图为样式依据。
- 三秒定格使用1600×1000 PNG，存档预览单独生成320×200 JPEG；不再把小预览放大用于定格。
- 关闭昼夜明暗切换，保留固定照明和物体阴影。历史弹窗统一深色米黄主题、像素字体。
- 测试脚本 tmp/room-qa/verify41.cjs 在1280和1000宽度实际启动Edge，验证24行及倒序、打卡格式、无重复签名、高清照片尺寸、五个SVG图标、固定照明、弹窗标题无重叠。已查看页面和弹窗截图。

## game42 定点修改
- 恢复 paper-v3.png 纸张，只调整字段和记录位置，未重新设计纸张。
- 人物 img width:auto、height定高且保持原图宽高比；浏览器测得显示比0.913856与源图0.913872一致。
- 机器反馈两秒自动清空；中心轴及指针整体向上3px，机身不移动。
- 历史只收录24个小时全部已成功或缺勤结算的日卡。使用右侧卡片同一DOM与实测计算样式生成静态冻结快照，尺寸、纸张和文字一致；不展示进行中的日卡。避免原先单独设计历史卡片导致样式不同。
- verify42.cjs实际验证：旧纸张、人物原比例、反馈自动消失、未完成卡不出现、完成卡快照与右侧同尺寸。已查看截图并修复重复LATE与纸张横线压字。

## game45
打卡机相对game44缩放80%，人物等比110%并下移30px，PERFORMER与WITNESS各上移1px。动态指针与插槽同步打卡机缩放。machine-no-lock.png由内置图像工具编辑，提示：Remove ONLY circular keyhole/lock below cream label; seamlessly replace with same olive pixel texture, preserve all other geometry, colors, canvas and alpha. 已检查实际渲染截图；拖卡和历史卡片回归检查通过。

Shutter sample: Holga shuttersound.ogg by Doitashimashite, public domain. https://commons.wikimedia.org/wiki/File:Holga_shuttersound.ogg . Playback skips initial 0.30 seconds.

Audio game59: Clock ticking by natalie, public domain, https://commons.wikimedia.org/wiki/File:Clock_ticking.ogg . Clean shutter CC0 https://slapalert.com/sounds/camera-shutter . Ending melody and transition cues are original Web Audio synthesis in check-in.js.
