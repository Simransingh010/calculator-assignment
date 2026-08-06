from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

def test_add_endpoint():
    response = client.post("/api/calculate", json={"operation": "add", "a": 5, "b": 3})
    assert response.status_code == 200
    assert response.json()["result"] == 8.0

def test_subtract_endpoint():
    response = client.post("/api/calculate", json={"operation": "subtract", "a": 10, "b": 4})
    assert response.status_code == 200
    assert response.json()["result"] == 6.0

def test_multiply_endpoint():
    response = client.post("/api/calculate", json={"operation": "multiply", "a": 3, "b": 4})
    assert response.status_code == 200
    assert response.json()["result"] == 12.0

def test_divide_endpoint():
    response = client.post("/api/calculate", json={"operation": "divide", "a": 20, "b": 5})
    assert response.status_code == 200
    assert response.json()["result"] == 4.0

def test_power_endpoint():
    response = client.post("/api/calculate", json={"operation": "power", "a": 2, "b": 3})
    assert response.status_code == 200
    assert response.json()["result"] == 8.0

def test_sqrt_endpoint():
    response = client.post("/api/calculate", json={"operation": "sqrt", "a": 16})
    assert response.status_code == 200
    assert response.json()["result"] == 4.0

def test_percent_endpoint():
    # Provide 'b' because validator requires it for all but sqrt
    response = client.post("/api/calculate", json={"operation": "percent", "a": 10, "b": 200})
    assert response.status_code == 200
    assert response.json()["result"] == 20.0

def test_divide_by_zero():
    response = client.post("/api/calculate", json={"operation": "divide", "a": 10, "b": 0})
    assert response.status_code == 400
    assert response.json()["detail"] == "Division by zero is undefined"

def test_sqrt_negative():
    response = client.post("/api/calculate", json={"operation": "sqrt", "a": -4})
    assert response.status_code == 400
    assert response.json()["detail"] == "Square root of a negative number is not real"

def test_missing_field_a():
    response = client.post("/api/calculate", json={"operation": "add", "b": 3})
    assert response.status_code == 422

def test_unknown_operation():
    response = client.post("/api/calculate", json={"operation": "unknown", "a": 5, "b": 3})
    assert response.status_code == 422

def test_missing_b_on_add():
    response = client.post("/api/calculate", json={"operation": "add", "a": 5})
    assert response.status_code == 422
