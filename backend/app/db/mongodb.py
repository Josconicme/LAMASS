# backend/app/db/mongodb.py
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from pymongo.errors import PyMongoError
from typing import Optional
import logging
import os

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB_NAME", "msdial")

# Global variables
_client: Optional[AsyncIOMotorClient] = None
_db: Optional[AsyncIOMotorDatabase] = None


async def connect_to_mongo():
    """Initialize MongoDB connection at app startup"""
    global _client, _db
    try:
        logger.info(f"Connecting to MongoDB at {MONGO_URI} ...")
        _client = AsyncIOMotorClient(MONGO_URI, maxPoolSize=10, minPoolSize=1)
        _db = _client[MONGO_DB_NAME]
        logger.info("✅ Connected to MongoDB successfully")
    except PyMongoError as e:
        logger.error("❌ MongoDB connection failed", exc_info=e)
        raise e


async def close_mongo_connection():
    """Close MongoDB connection at app shutdown"""
    global _client
    if _client:
        logger.info("Closing MongoDB connection ...")
        _client.close()
        logger.info("✅ MongoDB connection closed")


def get_database() -> AsyncIOMotorDatabase:
    """Get the current database instance"""
    global _db
    if _db is None:
        raise RuntimeError("Database not initialized. Call connect_to_mongo() first.")
    return _db
