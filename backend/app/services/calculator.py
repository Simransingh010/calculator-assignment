import math
from app.models.schemas import Operation

def calculate(operation: Operation, a: float, b: float | None = None) -> tuple[float, str]:
    """
    Perform the given operation on a (and optionally b).
    Returns (result, human_readable_expression).
    Raises ValueError for invalid operations (div by zero, sqrt of negative, etc.).
    """
    a_f = float(a)
    b_f = float(b) if b is not None else None

    if operation == Operation.add:
        if b_f is None:
            raise ValueError("Operation 'add' requires operand 'b'")
        result = a_f + b_f
        expression = f"{a_f} + {b_f} = {result}"
    elif operation == Operation.subtract:
        if b_f is None:
            raise ValueError("Operation 'subtract' requires operand 'b'")
        result = a_f - b_f
        expression = f"{a_f} - {b_f} = {result}"
    elif operation == Operation.multiply:
        if b_f is None:
            raise ValueError("Operation 'multiply' requires operand 'b'")
        result = a_f * b_f
        expression = f"{a_f} * {b_f} = {result}"
    elif operation == Operation.divide:
        if b_f is None:
            raise ValueError("Operation 'divide' requires operand 'b'")
        if b_f == 0.0:
            raise ValueError("Division by zero is undefined")
        result = a_f / b_f
        expression = f"{a_f} / {b_f} = {result}"
    elif operation == Operation.power:
        if b_f is None:
            raise ValueError("Operation 'power' requires operand 'b'")
        try:
            result = math.pow(a_f, b_f)
        except OverflowError:
            raise ValueError("Result is not a finite number")
        expression = f"{a_f} ^ {b_f} = {result}"
    elif operation == Operation.sqrt:
        if a_f < 0.0:
            raise ValueError("Square root of a negative number is not real")
        result = math.sqrt(a_f)
        expression = f"sqrt({a_f}) = {result}"
    elif operation == Operation.percent:
        if b_f is None:
            result = a_f / 100.0
            expression = f"{a_f}% = {result}"
        else:
            result = (a_f / 100.0) * b_f
            expression = f"{a_f}% of {b_f} = {result}"
    else:
        raise ValueError(f"Unknown operation: {operation}")

    if not math.isfinite(result):
        raise ValueError("Result is not a finite number")

    return result, expression
