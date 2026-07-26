import type { PhotoSize } from "@effect-ak/tg-bot-api"
import type { Client } from "../core/Context.js"

export default async function (client: Client, photo: PhotoSize) {
  // Получаем файл
  const file = await client.getFile({ fileId: photo.file_id })
  //   console.log(file)
  if (!file) throw new Error(" Не удалось загрузить изображение")
  // Ссылка на файл
  const data = "data" in file ? file.data : file
  if (!data) throw new Error(" Не удалось загрузить изображение")
  //   const url = `https://api.telegram.org/file/bot${process.env.TOKEN}/${}`

  // Скачиваем в память
  //   const response = await fetch(url)

  //   // Buffer
  //   const arrayBuffer = await response.arrayBuffer()
  //   const buffer = Buffer.from(arrayBuffer)

  //   // Base64
  //   const base64 = buffer.toString("base64")
  const imgdb = process.env.IMG_DB_KEY
  const formData = new FormData()
  // @ts-ignore
  formData.append("image", data.base64String())
  const resImgdb = await fetch(`https://api.imgbb.com/1/upload?key=${imgdb}`, {
    method: "POST",
    body: formData,
  })
  const resUrl = (await resImgdb.json())?.data
  if (!resUrl) throw new Error(" Не удалось загрузить изображение")
  return resUrl.display_url as any
}
