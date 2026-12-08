import os
from PIL import Image

DATASET_PATH = "data/PlantVillage"

total_images = 0
invalid_images = 0
total_classes = 0

print("FINAL DATASET VERIFICATION\n")

for class_name in sorted(os.listdir(DATASET_PATH)):

    class_path = os.path.join(DATASET_PATH, class_name)

    if os.path.isdir(class_path):
        total_classes += 1
        valid_count = 0

        for file in os.listdir(class_path):
            file_path = os.path.join(class_path, file)

            try:
                with Image.open(file_path) as img:
                    img.verify()
                valid_count += 1
                total_images += 1

            except Exception:
                invalid_images += 1
                print("Invalid:", file_path)

        print(class_name, ":", valid_count)

print("\n========== FINAL REPORT ==========")
print("Total Classes:", total_classes)
print("Valid Images:", total_images)
print("Invalid Images:", invalid_images)