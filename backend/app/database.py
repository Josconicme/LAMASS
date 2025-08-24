# app/database.py
from motor.motor_asyncio import AsyncIOMotorClient
import os

# MongoDB connection
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGODB_URL)
database = client.msdial_db

def get_projects_collection():
    """Get the projects collection from MongoDB."""
    return database.projects

def get_database():
    """Get the database instance."""
    return database
