import { useEffect, useState } from "react";
import "./App.css";
import Header from "./components/Header";
import HeroText from "./components/HeroText";
import ApiSetUp from "./components/ApiSetUp";
import BudgetSelector from "./components/BudgetSelector";

function App() {
	const [showApiSetUp, setShowApiSetUp] = useState(false);
	const [apiKeyInput, setApiKeyInput] = useState("");
	const [apiKey, setApiKey] = useState("");
	const [customNotes, setCustomNotes] = useState("");
	const [selectedBudget, setSelectedBudget] = useState(null);
	const [selectedStyle, setSelectedStyle] = useState(null);
	const [bikes, setBikes] = useState([]);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState("");

	useEffect(() => {
		const storedKey = localStorage.getItem("apiKey");
		if (storedKey) {
			setApiKey(storedKey);
		} else {
			setShowApiSetUp(true);
		}
	}, []);

	useEffect(() => {
		if (apiKey) {
			localStorage.setItem("apiKey", apiKey);
		}
	}, [apiKey]);

	const BUDGETS = [
		{
			id: "entry",
			emoji: "🌱",
			label: "Entry Level",
			range: "Under $800",
		},
		{
			id: "mid",
			emoji: "⚙️",
			label: "Mid Range",
			range: "$800 - $2,000",
		},
		{
			id: "performance",
			emoji: "🚀",
			label: "Performance",
			range: "$2,000 - $5,000",
		},
		{
			id: "premium",
			emoji: "💎",
			label: "Premium",
			range: "$5,000 - $10,000",
		},
		{
			id: "no-limit",
			emoji: "🏆",
			label: "No Limit",
			range: "$10,000+",
		},
	];

	const STYLES = [
		{ id: "road", emoji: "🛣️", label: "Road" },
		{ id: "mountain", emoji: "⛰️", label: "Mountain" },
		{ id: "gravel", emoji: "🪨", label: "Gravel" },
		{ id: "commuter", emoji: "🏙️", label: "Commuter" },
		{ id: "electric", emoji: "🔋", label: "Electric" },
		{ id: "touring", emoji: "🧳", label: "Touring" },
		{ id: "bmx", emoji: "🤸", label: "BMX / Trick" },
		{ id: "kids", emoji: "🧒", label: "Kids" },
	];

	const handleApiKeySubmit = (e) => {
		e.preventDefault();
		const trimmedKey = apiKeyInput.trim();
		if (trimmedKey) {
			setApiKey(trimmedKey);
			setShowApiSetUp(false);
		}
	};

	const fetchBikes = async (budget, style, notes) => {
		setBikes([]);
		setError("");
		setLoading(true);
		try {
			const prompt = `You are an expert bike shop consultant. A customer has a budget of ${budget.range} (${budget.label}) and wants a bike for ${style.label} riding. Additional notes from the customer: "${notes || "none"}".

Suggest exactly 5 real or realistic bike recommendations that fit this budget and riding style.
For each bike, return a JSON object with:
- name:string (brand and model name)
- emoji:string (1 fitting emoji)
- price:string (e.g. "$1,200")
- frameMaterial:string (e.g. "Aluminum", "Carbon Fiber", "Steel", "Titanium")
- difficulty:string ("BEGINNER","INTERMEDIATE","ADVANCED")
- description:string (1 sentence about why this bike fits the budget and riding style)
- specs:array of string (4-5 key specs like groupset, weight, wheel size, suspension, gearing)
- reviewQuote:string (a short realistic 1-sentence owner review quote in quotation marks)
- reviewerName:string (a realistic first name and last initial, e.g. "Sarah K.")

Return only a valid JSON array of 5 bikes, no markdown, no extra text.
`;

			const response = await fetch(
				"https://api.groq.com/openai/v1/chat/completions",
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${apiKey.trim()}`,
					},
					body: JSON.stringify({
						model: "llama-3.3-70b-versatile",
						messages: [{ role: "user", content: prompt }],
						temperature: 0.9,
						max_tokens: 8192,
						response_format: { type: "json_object" },
					}),
				},
			);

			if (!response.ok) {
				const err = await response.json().catch(() => ({}));
				console.log(err);
				throw new Error(
					err?.error?.message ||
						err?.error ||
						`Request failed with status ${response.status}`,
				);
			}

			const data = await response.json();
			const text = data.choices?.[0]?.message?.content;
			console.log(text);

			if (!text) throw new Error("No response from Groq");

			const cleaned = text
				.replace(/```json\n/g, "")
				.replace(/```\n?/g, "")
				.trim();
			let parsed = JSON.parse(cleaned);

			// Groq's json_object mode returns an object, not a bare array,
			// so unwrap whichever key holds the array.
			if (!Array.isArray(parsed)) {
				const arrayValue = Object.values(parsed).find((v) => Array.isArray(v));
				parsed = arrayValue || [];
			}

			setBikes(parsed);
		} catch (err) {
			console.log(err);
			setError(err.message || "Something went wrong. Please try again.");
		} finally {
			setLoading(false);
		}
	};

	const handleBudgetSelect = (budget) => {
		setSelectedBudget(budget);
	};

	const handleStyleSelect = (style) => {
		setSelectedStyle(style);
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!selectedBudget || !selectedStyle) return;
		fetchBikes(selectedBudget, selectedStyle, customNotes);
	};

	if (showApiSetUp) {
		return (
			<ApiSetUp
				apiKeyInput={apiKeyInput}
				setApiKeyInput={setApiKeyInput}
				onSubmit={handleApiKeySubmit}
			/>
		);
	}

	return (
		<>
			<div className="bg-white">
			<Header onChangeApiKey={() => setShowApiSetUp(true)} />
			<HeroText />
			<BudgetSelector
				budgets={BUDGETS}
				styles={STYLES}
				selectedBudget={selectedBudget}
				selectedStyle={selectedStyle}
				customNotes={customNotes}
				setCustomNotes={setCustomNotes}
				onBudgetSelect={handleBudgetSelect}
				onStyleSelect={handleStyleSelect}
				onSubmit={handleSubmit}
			/>

			<div className="px-5 max-w-6xl mx-auto py-10">
				{loading && (
					<p className="montserrat text-lg py-10">
						Finding the best bikes for you...
					</p>
				)}

				{error && (
					<p className="montserrat text-lg py-4 text-red-500">{error}</p>
				)}

				{bikes.map((bike, i) => (
					<div
						key={i}
						className="bg-neutral-900 text-white montserrat p-6 mb-6 rounded-2xl">
						<div className="flex items-center gap-3">
							<span className="text-3xl">{bike.emoji}</span>
							<h2 className="text-3xl font-bold">{bike.name}</h2>
						</div>
						<p className="text-lg font-light">{bike.description}</p>

						<div className="flex gap-3 flex-wrap mt-3">
							<p className="bg-white w-fit text-black rounded-full px-4 py-2">
								{bike.price}
							</p>
							<p className="bg-white w-fit text-black rounded-full px-4 py-2">
								{bike.frameMaterial}
							</p>
							<p className="bg-white w-fit text-black rounded-full px-4 py-2">
								{bike.difficulty}
							</p>
						</div>

						<h2 className="text-2xl font-bold mt-6">Specs</h2>
						<ul className="list-disc list-inside">
							{bike.specs?.map((spec, j) => (
								<li key={j}>{spec}</li>
							))}
						</ul>

						<div className="mt-6 border-l-4 border-amber-400 pl-4">
							<p className="text-lg italic font-light">{bike.reviewQuote}</p>
							<p className="text-sm text-neutral-400 mt-1">
								— {bike.reviewerName}
							</p>
						</div>
					</div>
				))}
				</div>
			</div>
		</>
	);
}

export default App;
