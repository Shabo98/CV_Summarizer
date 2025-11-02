FROM node:20-slim

WORKDIR /app

#install the dependencies
COPY package*.json ./
RUN npm install

#Bundle the app source
COPY . .

CMD ["npm", "start"]
