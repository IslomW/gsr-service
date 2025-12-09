import * as Joi from 'joi'

export const validation_schema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production')
    .default('development'),
  PORT: Joi.number().default(3000),
  DATABASE_NAME: Joi.string().required(),
  DATABASE_URI: Joi.string().required(),
  DATABASE_USER: Joi.string().required(),
  DATABASE_PASSWORD: Joi.string().required(),
  JWT_SECRET: Joi.string().required(),
  DOCS_PASSWORD: Joi.string().required(),
  BOT_TOKEN: Joi.string().required(),
})

export const configuration = () => ({
  env: process.env.NODE_ENV,
  port: parseInt(process.env.PORT, 10),
  database: {
    uri: process.env.DATABASE_URI,
    user: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    name: process.env.DATABASE_NAME,
  },
  jwt_secret: process.env.JWT_SECRET,
  docs_password: process.env.DOCS_PASSWORD,
  sms_api_url: process.env.SMS_API_URL,
  openai_api_key: process.env.OPENAI_API_KEY,
  base_url_image: process.env.BASE_URL_IMAGE,
  mailersend_api_key: process.env.MAILERSEND_API_KEY,
  mailersend_from_email: process.env.MAILERSEND_FROM_EMAIL,
  mailersend_from_name: process.env.MAILERSEND_FROM_NAME,
  front_end_url: process.env.FRONT_END_URL,
  resend_api: process.env.RESEND_API,
  firebase_project_id: process.env.FIREBASE_PROJECT_ID,
  firebase_private_key: process.env.FIREBASE_PRIVATE_KEY,
  firebase_client_email: process.env.FIREBASE_CLIENT_EMAIL,
  bot_token: process.env.BOT_TOKEN,
  bot_api: process.env.BOT_API,
  bot_api_key: process.env.BOT_API_KEY,
})

export default {
  isGlobal: true,
  load: [configuration],
  validationSchema: validation_schema,
  validationOptions: {
    abortEarly: true,
  },
}
export const FIREBASE_PRIVATE_KEY_DEV =
  '-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCTmenVkQ4Im8cQ\neXA+A6ZxUQbWN78zIQGDhF1FqbHTJsGoR4J7q/sWqp5Agtiw/IhcLBhcfVPNKoB8\nAJBgFDNgF7vThrIc4OJOqRr5k8cSq3KSLrbi/m2XPl8q2jSVcCDlYNwBLbPrhm7z\nicZLlm/K/wcQsKMsUxbitLZFICb4kp36GagwOJBnjL6NQtDuhDpocUDs6UdQBmdR\n9CgCq67k1B2w46KGPSsho8ZRtTA1uRUUNnzHoybnLW+azeHLUg/bk8mbu7VWar6B\nsvO3zz5ceVfOOiWfzZTQwmqV+OlTRVlPOEb+Lh1pF8YTAEd6pJhTb53VqC6rFOrt\nXqfI2xHtAgMBAAECggEACuTQOmADXiVJMvETlLAmR7TIQWVJ6lckSnWpgKu+oSv6\nHRZyDfiqhoi/N1mw7pck5VCn16O0XK8nXn+YKE81X4FA7qLBYJpEebPHduYuSjV3\nNkzWWLiYlBIZagtC2Ei3VNaqRjf+UILSi4z+orOOurfJ6LRwxqO3S7I0xbNSzQPA\nhKswM+3S7gr2Sgyokpi+ILYL+FBkxsjbUn2imDMMgupfctRYF5jV6j/sbonxTSLu\n+Ry5S29pwch4YKmw19REv1DR8qpJ5mr7hIjjYfztfq0DN4h9fAxnJTpnM4LPNZhH\njBmVZs1FcHz4OId3KMtVDTp4AJrqRNCkHnnjiqmToQKBgQC5F9jW7xs5DbwKa9rd\nryQTvRue+Dq/x4Mn9XnlKlsK/HNuVnTeXPGZPnWYDHQpm1GV3wBTD6NDeq5Ii89a\n3ZfC6zzyUwgZYiAH1pDC7cyuIw4TFTeChQ8LI3v7myzM2YkuA8tHuS6UifQHpp09\nPLwkaCid08qamFFVB6VwHZHSyQKBgQDMJTgk+eAqvecgXLz35Diu7ZZ7q/FsG8U9\nYnXdIZUkGEgAosrp2OfHSNvK9UOTHaWSk3zZh0VQ+AyB+jDinup8K5Xp/m9OOPE4\nXHcIyLku6l/lKdzY9Dh3s6Zq2yW6is3WsycOYsJyLeyBUjSWiIG7mm7JpiZ2m6/L\ngSo2URhUBQKBgCDpOZg2GcwSQh5EQT1rt+l+lZu1nZSeIBcJ0evKlTel3cx/uPYU\n5qyN65Dmnf0L7fzNExyxyiDkfnrNyUfp4OM6urKHywfgZ7udDk5qxBsuhoEkI6Ok\njyE25QO++r9N6tNwv0N4jOzCfs6hdJH/66A5mQc/MmY8sTGCU4tU5qnpAoGAIatt\n1CNmRoZlrV++RwBcHPXQoPsd6V+3K0Wm/N7CE17x2TEAWItOxv6MSbAkAgqcuU0c\nBWCbHRycK3/ROj9Nm0cxBZPSVctsdYhCla9NY6CCSnCaHSpCefOmWe9lDJxCEMwh\nf+zn9x795+JgDAfdpcx1w0plA6Dv4JegF69OXOUCgYB9CHnjmyNnunhQJ+IahCLB\nLJr4gCjhjtHkHNbRpupaP6cyDmyi4fGaqmRCIERJUt2ddDrxoJxD83YtVzozx6T6\nQpttcrqVqH3AvKTMMTOhIFoe1tIpq5FrqJrn4uu1FExoFJiH5xSWrS+DM0ehwQDO\n8X5VJM8hLE3u0vN1/xeWbA==\n-----END PRIVATE KEY-----\n'

export const FIREBASE_PRIVATE_KEY_PROD =
  '-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQCrjZIf+XdDB3Jg\nx5ji6ZQDCJC6YQIhIXilivjHKpTf800torjKhUTba7DWBpcy/VVtOyWGO8bin3uM\nhBgBhHMsydnQXd+t/dFdGj3V09pE7ZdO02DBb4PdCogIsK5ekSaAisBFBgQfLeYD\ny3qr5g6B57f90IkK7/HLIbG3McKFiW8lXLFfDzghGBikhZYvshJH5Or/mmXAMoxD\ntfriTw20YFOef/Ko63SOPITI88GF6nHAhlAYPO20/RoLoWtMtCtturXfnECbpsNb\npXSyKCEnAcV8/onTElKg1bATPCYP9Po5ybArC4mQ0a+UjCxAk1jVUuZ3ba9qZhAL\nEyClwa+VAgMBAAECggEAAiLttnCPZSojE68jVB7E5Ugb2/kC+JxSRHwsvqI6ShMI\nG4Y4F0GTSsjrt1v2pxUTlXF+n/jU8Gk8YH1xT8IxWFXyh09GpAPnXGmhaoJ3Ez5Y\nO4w+BhAC9uOU2nLaK7r9XULHw971edlC+49y/tALJIquYRP8mO0bDZoPp1s7Hm7t\n+gKY5LPL7KnnPjw7JZFZHbQs+5lbXGuqkTSQGVNDgTTXP1WHXebI1YAQi1gJpD3Q\ntdHGOLX7olpb4VIyFlH3EeVWZyAXenOckV2rpWBLiXOUPVX/fPf6yWmx1Y3mz6ss\nxEmtpZMh3++J/rz5l2nF9NF5T9/p6pTvX5Yq8NUGkQKBgQDpxilVghupk6sg24xm\nzab8uNJ/qp2hk35tiuVo/U/x/zvgEZKGeuvEzus3fDod2pvDCtvEo9WpLTwjFRpE\nOK9QxIua/tP2I7W+J+KSv3UvluNJX1X3ZLfyLyDh0jgNESjgElOODLOMOejQvtR2\n+8YmsXpwq2RaDOFyTMPJPok6iQKBgQC73QIKKjWYVzdcbUmtHqj0gOr/CFjxaWN1\n6GXvI6rWw4PEQ3GsIt5dUmeBcs8ulf3uBujLL1VwBhv1O9LGGX3bfRdh1FeaBTe+\nsA2ihYLS51U2CghLPYlYiCOOIvzEzrT2uNxa6ptJLARxLOzFMi5eBh8zxDqKD9Qy\nGTThd2/ZrQKBgEIP1a5sThTlvf5TDKIgi4fvUszxEgqO+7NJBPteWjEwx2LSlG2c\nXvQG5UGQwXueQ1Yiw2gWRFLCjbP8SqfsvN4+LJVoXc242asa6lQ99oe0RBZ/8nMu\n6yxtVQV7uos2xi5L/4Cs5jBCTSBwTOoyzBQzIz6jsIAiE7ORLeK44V7BAoGALu7/\nFHUJIL8hWJkBIBwZz8Ppcb+vINjYfVuLI9yAUNlVsRG8c2nerefpbgC13AijAPV+\n8UwpByyvjWvds5ooxE4TKmC3ZgZJr/0h2umKDpC2zCJjghCkoJaac2cwSSbvNPho\nLNqR4wz5KyEzIezwgpL69p7elSFxPPbpLC7/pZ0CgYAXuJvNf8Y2WrzTRloFNNXt\nHqHOpNwWk1G+BFBmyhqcHMf4W/2RFZav6GnH2GDu0+6HaxhLOeFbxcFzFxhvYQFA\n5lR30aTcmcEd27pLQZj16rcXPG0B2CETkjroZ2z3qaHYNKYz4Cgs0WA4E4Oh0ZYk\n75dYywsXO15RCDodSRZ1OQ==\n-----END PRIVATE KEY-----\n'
