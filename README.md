🇲🇦 Darija Translator
LLM-Powered RESTful Web Service

1. Project Overview

Darija Translator is an LLM-powered translation service designed to translate text into Moroccan Arabic (Darija).

The project uses the Gemini API to generate translations and provides a RESTful web service that can be accessed through multiple client applications.

The main objective is to make Darija translation accessible across different platforms through a centralized backend.

2. Project Architecture

The system follows a Client-Server Architecture.

- Backend:Java, Jakarta REST, Maven and WildFly.
- AI Integration:Google Gemini API.
- Authentication: Protected REST API endpoints.
- Clients:Chrome Extension, PHP, Python and React Native.

All client applications communicate with the same RESTful backend.

5. Backend Functionality

The backend provides a RESTful endpoint for translation.

Translation process:

1. The client sends a text to the REST API.
2. The authentication mechanism checks the request.
3. The backend sends the text to the Gemini API.
4. Gemini generates the Darija translation.
5. The backend returns the result in JSON format.

Example Request

```http
POST /api/translator/translate
Content-Type: application/json
```

Request body:

```json
{
  "text": "Technology makes our lives easier."
}
```

Example Response

```json
{
  "translation": "التكنولوجيا كتسهل حياتنا."
}
```

The response above is an illustrative example.

6. Client Applications

The service can be accessed through four client applications:

Chrome Extension
Allows users to translate selected text directly from their browser.

PHP Client
Provides a web-based interface to interact with the translation API.

Python Client
Sends HTTP requests to the backend and displays the translation.

React Native Mobile Application
Provides a mobile interface for translating text into Moroccan Darija.

7. Authentication and Security

The REST API uses an authentication mechanism to protect access to translation endpoints.

The Gemini API key is configured on the backend and should never be exposed in client applications or committed to GitHub.

8. UML Documentation

The `uml/` directory contains the system design diagrams:

- Class Diagram: Describes the main classes and their relationships.
- Deployment Diagram: Illustrates the deployment architecture.
- Use Case Diagram: Represents the interactions between users and the system.
- Sequence Diagram: Shows the translation request workflow.
- Component Diagram: Illustrates the main software components.

9. Installation and Execution

Backend

1. Clone the repository:

```bash
git clone darija-translator
```

2. Open the backend project in IntelliJ IDEA or another Java IDE.
3. Configure the Gemini API key as an environment variable.
4. Build the project using Maven:

```bash
mvn clean package
```

5. Deploy the generated WAR file to WildFly.
6. Start the server and test the REST API using Postman
Clients

Open the appropriate folder inside `clients/` and follow the instructions provided for each application.

10. API Configuration

Configure the following information in your local environment:

- Gemini API key.
- Backend server URL.
- Authentication credentials or token, as required by the implementation.

Do not publish private credentials in the repository.

11. Project Objective

This project demonstrates the practical use of:

- RESTful web services.
- Large Language Model integration.
- API authentication.
- Client-server communication.
- Cross-platform application development.
- UML software design.

12.Demonstration Video :[Lien]([https://drive.google.com/drive/my-drive](https://drive.google.com/file/d/1lmW9MghALgNTjjRD75EngjH9jdhOx5Ql/view))
