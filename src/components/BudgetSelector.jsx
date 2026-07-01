import React from "react";

const BudgetSelector = ({
	budgets,
	styles,
	selectedBudget,
	selectedStyle,
	customNotes,
	setCustomNotes,
	onBudgetSelect,
	onStyleSelect,
	onSubmit,
}) => {
	return (
		<div className="max-w-6xl mx-auto">
			<h2 className="text-2xl montserrat py-3">1. Pick your budget</h2>
			<div className="grid grid-cols-3 gap-6 mb-10">
				{budgets.map((budget) => (
					<button
						key={budget.id}
						onClick={() => onBudgetSelect(budget)}
						className={`bg-neutral-900 p-6 rounded-2xl ${
							selectedBudget?.id === budget.id ? "ring-4 ring-green-400" : ""
						}`}>
						<div className="text-3xl">{budget.emoji}</div>
						<div className="text-xl montserrat text-white">{budget.label}</div>
						<div className="text-sm montserrat text-neutral-400">
							{budget.range}
						</div>
					</button>
				))}
			</div>

			<h2 className="text-2xl montserrat py-3">2. Pick your riding style</h2>
			<div className="grid grid-cols-3 gap-6">
				{styles.map((style) => (
					<button
						key={style.id}
						onClick={() => onStyleSelect(style)}
						className={`bg-neutral-900 p-6 rounded-2xl ${
							selectedStyle?.id === style.id ? "ring-4 ring-green-400" : ""
						}`}>
						<div className="text-3xl">{style.emoji}</div>
						<div className="text-xl montserrat text-white">{style.label}</div>
					</button>
				))}
			</div>

			<form onSubmit={onSubmit} className="border-t-2 my-10">
				<h2 className="text-2xl montserrat py-5">Anything else? (optional)</h2>

				<input
					value={customNotes}
					onChange={(e) => setCustomNotes(e.target.value)}
					type="text"
					className="w-full p-4 rounded-full bg-neutral-100"
					placeholder="e.g. need disc brakes, prefer a certain brand, height 5'9..."
				/>

				<button
					type="submit"
					disabled={!selectedBudget || !selectedStyle}
					className="bg-neutral-900 text-white px-4 py-2 rounded-full montserrat my-5 ">
					Find My Bikes
				</button>
			</form>
		</div>
	);
};

export default BudgetSelector;
