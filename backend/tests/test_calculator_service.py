import pytest
from app.services.calculator import calculate
from app.models.schemas import Operation


# ── Basic arithmetic ─────────────────────────────────────────────────────────

def test_add():
    res, expr = calculate(Operation.add, 3, 4)
    assert res == 7.0
    assert expr == "3.0 + 4.0 = 7.0"


def test_subtract():
    res, expr = calculate(Operation.subtract, 10, 3)
    assert res == 7.0
    assert expr == "10.0 - 3.0 = 7.0"


def test_multiply():
    res, expr = calculate(Operation.multiply, 3, 4)
    assert res == 12.0
    assert expr == "3.0 * 4.0 = 12.0"


def test_divide():
    res, expr = calculate(Operation.divide, 10, 2)
    assert res == 5.0
    assert expr == "10.0 / 2.0 = 5.0"


def test_divide_by_zero():
    with pytest.raises(ValueError, match="Division by zero is undefined"):
        calculate(Operation.divide, 10, 0)


def test_divide_negative():
    res, expr = calculate(Operation.divide, -10, 2)
    assert res == -5.0


def test_multiply_by_zero():
    res, _ = calculate(Operation.multiply, 99, 0)
    assert res == 0.0


# ── Exponentiation ───────────────────────────────────────────────────────────

def test_power():
    res, expr = calculate(Operation.power, 2, 10)
    assert res == 1024.0
    assert expr == "2.0 ^ 10.0 = 1024.0"


def test_power_zero_exponent():
    res, _ = calculate(Operation.power, 5, 0)
    assert res == 1.0


def test_power_overflow():
    with pytest.raises(ValueError, match="Result is not a finite number"):
        calculate(Operation.power, 10.0, 1000.0)


# ── Square root ──────────────────────────────────────────────────────────────

def test_sqrt():
    res, expr = calculate(Operation.sqrt, 25)
    assert res == 5.0
    assert expr == "sqrt(25.0) = 5.0"


def test_sqrt_zero():
    res, expr = calculate(Operation.sqrt, 0)
    assert res == 0.0
    assert expr == "sqrt(0.0) = 0.0"


def test_sqrt_negative():
    with pytest.raises(ValueError, match="Square root of a negative number is not real"):
        calculate(Operation.sqrt, -1)


def test_sqrt_fraction():
    res, _ = calculate(Operation.sqrt, 2)
    assert abs(res - 1.4142135623730951) < 1e-10


# ── Percentage ───────────────────────────────────────────────────────────────

def test_percent_of_value():
    res, expr = calculate(Operation.percent, 50, 200)
    assert res == 100.0
    assert expr == "50.0% of 200.0 = 100.0"


def test_percent_of_zero():
    res, _ = calculate(Operation.percent, 25, 0)
    assert res == 0.0


def test_percent_without_b():
    res, expr = calculate(Operation.percent, 50)
    assert res == 0.5
    assert expr == "50.0% = 0.5"


# ── Missing operands ─────────────────────────────────────────────────────────

@pytest.mark.parametrize("op", [
    Operation.add,
    Operation.subtract,
    Operation.multiply,
    Operation.divide,
    Operation.power,
])
def test_missing_b_raises(op):
    with pytest.raises(ValueError):
        calculate(op, 5)


# ── Expression string sanity ─────────────────────────────────────────────────

def test_expression_non_empty():
    _, expr = calculate(Operation.add, 1, 1)
    assert len(expr) > 0


def test_expression_contains_equals():
    _, expr = calculate(Operation.multiply, 6, 7)
    assert "=" in expr
