# LLM Pipeline Builder

## Overview

This project is a web-based application that allows users to build and execute simple LLM pipelines using a visual interface. Users can create pipelines, configure nodes, connect components, and submit the pipeline to the backend for execution.

The system consists of a React frontend and a FastAPI backend. The frontend allows users to design the pipeline visually, while the backend processes the pipeline request and returns the output.

## Features

* Visual pipeline builder interface
* Drag-and-drop pipeline components
* Submit pipeline to backend
* Backend API for pipeline execution
* Integration with LLM models using API

## Technologies Used

Frontend:

* React
* JavaScript
* HTML / CSS

Backend:

* Python
* FastAPI
* Uvicorn

## Project Structure

project
├── frontend
│ ├── public
│ ├── src
│ └── package.json
│
├── backend
│ ├── main.py
│ └── requirements.txt
│
└── README.md

## Installation

### Clone the repository

```
git clone https://github.com/your-username/LLM-Pipeline-Builder.git
cd LLM-Pipeline-Builder
```

### Backend Setup

```
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

Backend will run at:

```
http://127.0.0.1:8000
```

### Frontend Setup

Open another terminal:

```
cd frontend
npm install
npm start
```

Frontend will run at:

```
http://localhost:3000
```

## How to Use

1. Open the frontend in the browser.
2. Create a pipeline using the interface.
3. Add required nodes and connect them.
4. Click **Submit Pipeline**.
5. The request will be sent to the backend API.
6. Backend processes the pipeline and returns the result.

## Notes

API keys or secrets should not be stored directly in the repository. Use environment variables instead.

## Author

Shravani Bhat
