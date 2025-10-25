#!/bin/bash

echo "Waiting for MySQL..."
while ! nc -z db 3306; do
  sleep 0.5
done
echo "MySQL started"

echo "Running migrations..."
python manage.py migrate

echo "Populating database..."
python manage.py populate_db

echo "Starting Django server..."
python manage.py runserver 0.0.0.0:8000
