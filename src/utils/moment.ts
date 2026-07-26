import moment from "moment"
moment.locale("ru")
export default (date: number | Date) => {
  return moment(date)
}
