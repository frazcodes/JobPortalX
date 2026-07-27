from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

class Database:
    client: AsyncIOMotorClient = None
    database = None

    @classmethod
    async def connect(cls):
        cls.client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
        cls.database = cls.client.jobportal
        print("Connected to MongoDB")

    @classmethod
    async def close(cls):
        if cls.client:
            cls.client.close()
            print("Closed MongoDB connection")

    @classmethod
    def get_db(cls):
        return cls.database
