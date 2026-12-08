import os

DATASET_PATH = "data/PlantVillage"

classes = sorted(os.listdir(DATASET_PATH))

print("AGRI VISION AI - DATASET IMAGE REPORT")
print("=" * 45)

total_images = 0

for class_name in classes:

    class_path = os.path.join(DATASET_PATH, class_name)

    images = os.listdir(class_path)

    image_count = len(images)

    total_images += image_count

    print(f"{class_name}: {image_count} images")

print("=" * 45)
print("Total Disease Classes:", len(classes))
print("Total Images:", total_images)
