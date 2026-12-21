#!/bin/bash

cd "$(dirname "$0")/src"
uv run uvicorn backend.main:app --reload