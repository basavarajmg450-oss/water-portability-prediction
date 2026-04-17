import pandas as pd
import numpy as np

def generate_dummy_data(n=1000):
    np.random.seed(42)
    data = {
        'ph': np.random.uniform(0, 14, n),
        'Hardness': np.random.uniform(100, 300, n),
        'Solids': np.random.uniform(5000, 50000, n),
        'Chloramines': np.random.uniform(2, 12, n),
        'Sulfate': np.random.uniform(200, 500, n),
        'Conductivity': np.random.uniform(200, 700, n),
        'Organic_carbon': np.random.uniform(5, 25, n),
        'Trihalomethanes': np.random.uniform(10, 110, n),
        'Turbidity': np.random.uniform(1, 7, n),
        'Potability': np.random.randint(0, 2, n)
    }
    df = pd.DataFrame(data)
    # Add some null values to simulate real dataset
    for col in ['ph', 'Sulfate', 'Trihalomethanes']:
        df.loc[df.sample(frac=0.1).index, col] = np.nan
    return df

if __name__ == "__main__":
    df = generate_dummy_data()
    df.to_csv('water_potability.csv', index=False)
    print("Dummy data generated at water_potability.csv")
