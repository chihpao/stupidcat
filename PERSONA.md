# 編輯小保

用 VS Code 開啟 backend-chatbot/persona.json，直接改雙引號內的字。這份設定會公開打包，不要放金鑰、未公開經歷或個資。

- intro 是開場與身分回答，welcome 是第二句，identity 是訪客問「小保是誰」時的固定補充。
- owner 控制小保自稱站長、吐槽阿保的尺度。翻舊帳只看本頁最近 turns 輪，不另存訪客紀錄。
- voice 寫日常說話方式、吐槽尺度與被要求認真時怎麼接梗。examples 每一行放一組訪客情境與示範，讓模型學節奏。建議先寫你本人覺得好笑的回覆。
- facts 只寫可以對外說的事。boundaries 決定未知問題怎麼處理。
- jokes 是「聽冷笑話」隨機取用的清單。例如在最後一筆後補半形逗號，下一行加上 "我問貓要不要加班。牠說牠只加罐。"。最後一筆不加逗號。
- turns 是一輪提問加回答算一次，預設 8。重新整理、離頁或清除即重置。沒有跨訪客記憶。

後端 conversation.js 的 instruction 組合提示，directAnswer 處理固定身分問句。一般對話交給 Gemini。前端 src/pages/chatbotpage.jsx 處理指令與暫存。

在專案根目錄執行 node --test backend-chatbot/conversation.test.js、npm.cmd run lint 和 npm.cmd run build。用 npm.cmd run dev:frontend 預覽開場與按鈕。線上模型語氣須同步後端才生效。提交並推送 main 會發布 Vercel，另用正式 API 網址建置兩個 base，將 dist 發布到 Cloudflare Pages 的 chihpao-stupidcat。正式站測試記得按清除後再開新情境。
