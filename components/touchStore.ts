/** 本機（ICU-A-01）最後一次臨床觸控時間，給 MIS 頁的 OOB 防呆判斷使用 */
let last = 0;
export const markTouch = () => {
  last = Date.now();
};
export const lastTouch = () => last;
