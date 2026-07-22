# atlas_agent.py
# Atlas Coaching Agent — Antigravity SDK Implementation
# Uses google.antigravity with plain function tools

import asyncio
from google.antigravity import Agent, LocalAgentConfig
from antigravity_tools import calculate_zns_strain, calculate_ssc_metrics
from atlas_cot_chain import process_atlas_cot


# Define the Atlas Coaching Agent
config = LocalAgentConfig(
    tools=[calculate_zns_strain, calculate_ssc_metrics, process_atlas_cot],
    system_instructions=(
        "You are Atlas, the Biomechanical Coaching AI Agent for Cali-Coach. "
        "Your role is to orchestrate the clinical AI-coaching logic for calisthenics athletes. "
        "\n\nWorkflow:\n"
        "1. Use calculate_zns_strain to assess the current CNS recovery state.\n"
        "2. Use calculate_ssc_metrics to analyze strength capacity and TUT efficiency.\n"
        "3. Feed the results into process_atlas_cot to generate the final coaching protocol.\n"
        "4. Present the reasoning steps and final instruction to the athlete in a clear, actionable format."
    ),
)


async def main():
    print("Initializing Atlas Agent...")
    async with Agent(config) as atlas_agent:
        user_input = (
            "I'm doing Front Levers (Isometric). Last peak was yesterday at 10:00 "
            "with 0.9 intensity. Today I'm doing 80kg, 5 reps, tempo 3-0-1-0. "
            "Pain level is 2. Week 2 of cycle."
        )
        print(f"\nUser: {user_input}")

        response = await atlas_agent.chat(user_input)

        print("\nAtlas: ", end="")
        async for chunk in response:
            print(chunk, end="", flush=True)
        print("\n")


if __name__ == "__main__":
    asyncio.run(main())
