from setuptools import setup, find_packages

setup(
    name="streak-keeper",
    version="0.1.0",
    packages=find_packages(),
    include_package_data=True,
    install_requires=[
        "anthropic>=0.18.0",
        "gitpython>=3.1.40",
        "requests>=2.31.0",
        "click>=8.1.7",
        "python-dotenv>=1.0.1",
        "rich>=13.7.0",
    ],
    entry_points={
        "console_scripts": [
            "streak-keeper = streak_keeper.cli:main",
        ],
    },
    author="Streak Keeper Maintained",
    description="Automatically maintains your GitHub contribution streak with elegant, AI-generated Python scripts and commits",
    python_requires=">=3.8",
)
