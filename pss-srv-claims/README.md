## PSS-SRV-CLAIMS

<p  align="center">
<img src="https://images.weserv.nl/?url=https://lh5.googleusercontent.com/-lAYuDLZaW28/AAAAAAAAAAI/AAAAAAAAAAA/NeRxE-5UNpw/s44-p-k-no-ns-nd/photo.jpg?v=4&h=100&w=100&fit=cover&mask=circle&maxage=7d" alt="Logo Gama"/>
</p>
<p  align="center">version 0.0.1</p>

## Description

Here is a description of the project.

# Technology Stack

Language: TypeScript.  
Library/Frameworks: Nestjs.  
Other tools: something

# Commands

## Installation

Clone this repo

```bash
git clone <clone URL>
```

Run yarn install and unit testing

```bash
yarn install
yarn run test
```

Run project (npx) and watch for changes

```bash
yarn start:dev
```

Or serve it (build and serve)

```bash
yarn build
yarn serve
```

## Migrations

Create a migration

```bash
yarn migration:create  <migration-name>
```

# Environment Variables

## For Local Environment

Add the environment variables to a .env file.
For example:
NODE_ENV="development"

## For Azure

Environment variables are defined in values.yml files, located in the .azure-devops/helm/ folder.

### Public variables example  

APP_PORT: "3000"

### Private variables example  

NODE_ENV:`__DEV__`

In the case of private variables, register them in azure:  
Pipelines > Library > variables groups

## List of Variables

|Context | Variable | Description |
|--------|----------|-------------|
|APP | NODE_ENV | Represents the environment in which the application is running `[development |staging|production]`.

## Docs

<p> The postman docs are available in: <a href='#'> docs/postman </a> </p>

## References

<p>DEV <a href="#"> Endpoint </a> and <a href="#">Swagger docs</a></p>
<p>QA <a href="#"> Endpoint </a> and <a href="#">Swagger docs</a></p>
<p>PROD <a href="#"> Endpoint </a> and <a href="#">Swagger docs</a></p>

# Contributors

- Name
