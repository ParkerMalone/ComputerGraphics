import random

# Generate 99 random single-digit numbers and store them in a list
random_numbers = [random.randint(0, 9) for _ in range(99)]

# Convert the list of numbers to a single integer by joining as a string
long_number = int("".join(map(str, random_numbers)))

# Print the 99-digit integer
print(long_number)