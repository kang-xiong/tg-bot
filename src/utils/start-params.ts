export default (...params: string[]) =>
  `t.me/${process.env.BOT_USERNAME}?start=${params.join("-")}`
