import numpy as np

from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error


MIN_RECORDS = 5


def predict_performance(percentages):

    values = np.asarray(percentages, dtype=float)

    if values.ndim != 1:
        raise ValueError("Expected one-dimensional marks")

    if not np.all(np.isfinite(values)):
        raise ValueError("Invalid marks")

    if np.any((values < 0) | (values > 100)):
        raise ValueError("Marks must be between 0 and 100")

    total_records = len(values)

    if total_records < MIN_RECORDS:
        return {
            "available": False,
            "predicted_percentage": None,
            "historical_average": (
                round(float(values.mean()), 2)
                if total_records else None
            ),
            "records_used": total_records,
            "message": "Insufficient historical records",
        }

    x = np.arange(total_records).reshape(-1, 1)

    model = LinearRegression()

    model.fit(x, values)

    prediction = model.predict(
        [[total_records]]
    )[0]

    prediction = float(
        np.clip(prediction, 0, 100)
    )

    slope = float(model.coef_[0])

    if slope > 0.5:
        trend = "improving"
    elif slope < -0.5:
        trend = "declining"
    else:
        trend = "stable"

    # Walk-forward evaluation using earlier records.

    actual = []
    predicted = []

    for index in range(3, total_records):

        evaluation_model = LinearRegression()

        evaluation_model.fit(
            x[:index],
            values[:index],
        )

        estimate = evaluation_model.predict(
            x[index:index + 1]
        )[0]

        predicted.append(
            float(np.clip(estimate, 0, 100))
        )

        actual.append(float(values[index]))

    mae = mean_absolute_error(
        actual,
        predicted,
    )

    return {
        "available": True,
        "predicted_percentage": round(prediction, 2),
        "historical_average": round(
            float(values.mean()), 2
        ),
        "trend": trend,
        "records_used": total_records,
        "validation_records": len(actual),
        "validation_mae": round(float(mae), 2),
        "model": "linear_regression",
    }