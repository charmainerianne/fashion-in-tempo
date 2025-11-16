print("--- Starting final test ---")

try:
    print("1. Importing create_engine...")
    from sqlalchemy import create_engine

    print("2. Importing sessionmaker, declarative_base...")
    from sqlalchemy.orm import sessionmaker, declarative_base

    print("3. Importing settings (this should work)...")
    from app.core.config import settings
    print("   ...Settings imported.")

    print("4. Creating engine (this is the most likely fail)...")
    engine = create_engine(settings.DATABASE_URL)
    print("   ...Engine created.")

    print("5. Creating SessionLocal...")
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    print("   ...SessionLocal created.")

    print("6. Creating Base...")
    Base = declarative_base()
    print("   ...Base created.")

    print("\n[SUCCESS] All components of database.py loaded correctly.")
    print(f"Base object: {Base}")

except Exception as e:
    print(f"\n[FAILURE] The error happened at the step above.")
    print(f"Error Type: {type(e)}")
    print(f"Error Details: {e}")
    import traceback
    traceback.print_exc()

print("--- Finished final test ---")