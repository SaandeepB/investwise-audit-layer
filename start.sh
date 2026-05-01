#!/bin/bash
# Start both backend and frontend for InvestWise

echo "=== InvestWise Startup ==="

# Backend
echo "[1/2] Starting FastAPI backend..."
cd backend
pip install -r requirements.txt -q
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!
echo "    Backend PID: $BACKEND_PID"

# Frontend
echo "[2/2] Starting Next.js frontend..."
cd ../frontend
npm install -q
npm run dev &
FRONTEND_PID=$!
echo "    Frontend PID: $FRONTEND_PID"

echo ""
echo "=== Ready ==="
echo "  Frontend: http://localhost:3000"
echo "  Backend:  http://localhost:8000"
echo "  API docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop both servers."
wait
