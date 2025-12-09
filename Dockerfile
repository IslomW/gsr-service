FROM node:20-alpine

RUN apk add --no-cache python3 py3-pip gcc musl-dev python3-dev poppler-utils


RUN python3 -m venv /opt/venv
ENV PATH="/opt/venv/bin:$PATH"
RUN pip3 install --no-cache-dir pdf2image

WORKDIR /usr/src/app

COPY package.json ./

RUN npm i

RUN yarn install

COPY . .

RUN yarn run build

EXPOSE 3000

CMD ["node", "dist/main"]
