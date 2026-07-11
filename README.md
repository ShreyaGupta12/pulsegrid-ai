# PulseGrid AI

> AI-Driven Decision Intelligence Platform for District Public Healthcare
Access on https://pulsegrid-ai12.web.app
<p align="center">
  <img src="docs/assets/logo.png" alt="PulseGrid AI Logo" width="180"/>
</p>

---

## Overview

PulseGrid AI is an AI-powered healthcare operations platform designed to help District Health Administrators monitor, predict, and optimize Primary Health Centres (PHCs) and Community Health Centres (CHCs).

The platform addresses critical operational issues such as:

- Medicine stock-outs
- Unpredictable patient footfall
- Bed shortages
- Doctor attendance monitoring
- Diagnostic availability
- Resource redistribution across PHCs
- District-wide health intelligence

Instead of reacting to shortages, PulseGrid AI enables proactive, AI-assisted decision-making.

---

## Problem Statement

PHCs and CHCs often rely on manual registers and fragmented reporting systems.

This results in:

- Medicine shortages
- Delayed procurement
- Poor resource utilization
- Lack of district-wide visibility
- Overcrowded health centres
- Underutilized neighbouring facilities

District administrators require real-time visibility and predictive insights to allocate resources efficiently.

---

## Solution

PulseGrid AI combines real-time operational data with machine learning and optimization algorithms to support healthcare administrators.

### Key Features

- 📦 Medicine Inventory Management
- 📈 AI Demand Forecasting
- 🏥 Bed Availability Monitoring
- 👨‍⚕️ Doctor Attendance Tracking
- 🧪 Diagnostic Availability Monitoring
- 🚨 Early Stock-out Alerts
- 🔄 AI Resource Redistribution
- 🗺 District Health Dashboard
- 🤖 Gemini AI Copilot
- 🎙 Voice-Based Multilingual Assistant

---

# AI Components

## Forecasting

- XGBoost
- SHAP Explainability

Predicts:

- Medicine demand
- Patient footfall
- Bed occupancy
- Diagnostic kit consumption

---

## Optimization

Google OR-Tools

Generates optimized medicine redistribution plans across PHCs.

---

## AI Copilot

Powered by Google Gemini API.

Supports:

- District summaries
- Natural language analytics
- Health centre recommendations
- Weekly reports
- Intelligent Q&A

---

# Tech Stack

## Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- Zustand
- TanStack Query
- React Router
- Recharts
- React Leaflet

## Backend

- FastAPI
- SQLAlchemy 2
- Alembic
- PostgreSQL
- JWT Authentication
- Pydantic v2

## AI

- XGBoost
- OR-Tools
- SHAP
- Gemini API

## Cloud

- Google Cloud Run
- Cloud SQL
- Firebase Authentication
- Cloud Storage
- BigQuery
- Translation API
- Speech-to-Text

---

# Project Structure

```text
pulsegrid-ai/

├── frontend/
├── backend/
├── ml/
├── infrastructure/
├── docs/
├── datasets/
├── scripts/
├── presentation/
├── docker-compose.yml
├── README.md
└── LICENSE
```

---

# Architecture

```text
React Frontend
        │
FastAPI Backend
        │
 PostgreSQL
        │
 ├── Forecasting (XGBoost)
 ├── Optimization (OR-Tools)
 ├── Gemini Copilot
 └── REST API
```

---

# Getting Started

## Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/pulsegrid-ai.git

cd pulsegrid-ai
```

## Start Development

```bash
docker compose up --build
```

Backend:

```
http://localhost:8000
```

Frontend:

```
http://localhost:5173
```

---

# Roadmap

- [x] Project Initialization
- [ ] Authentication
- [ ] Inventory Module
- [ ] Patient Management
- [ ] Bed Monitoring
- [ ] Doctor Attendance
- [ ] Diagnostics
- [ ] AI Forecasting
- [ ] Resource Optimization
- [ ] Dashboard
- [ ] Gemini Copilot
- [ ] Voice Assistant
- [ ] Deployment

---

# Google Cloud Services

- Cloud Run
- Cloud SQL
- Firebase
- Gemini API
- BigQuery
- Translation API
- Speech-to-Text
- Cloud Storage

---

# License

MIT License

---

Built for the **Google Cloud × Hack2Skill – Code for Communities Hackathon**.
