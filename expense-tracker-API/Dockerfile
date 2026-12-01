# FROM node:22-alpine

# WORKDIR /app

# COPY package*.json ./

# RUN npm install

# COPY . .

# # RUN npx prisma generate
# RUN npx prisma generate && npx prisma migrate deploy

# EXPOSE 5000
# CMD [ "npm", "run", "dev" ]
FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install 

COPY . .

RUN npx prisma generate
EXPOSE 5000

CMD ["npm", "run", "dev"]