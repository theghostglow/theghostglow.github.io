---
title: An Index in a Sentence
description: Trustworthy backtests are more like assembly lines than magic tricks
pubDate: 2026-12-02
category: quant
---

Ask Claude for a backtest and you’ll get one in seconds—complete with a Sharpe ratio and plenty of conviction. Whether it’s right is another matter. Future leaks, misaligned dates, or unrealistic pricing can turn a mediocre idea into an illusion. Worse, fresh code for every strategy means starting from scratch on verification—so almost none of it reaches production.

To fix these, I’ve been building an index backtesting engine with Claude around one constraint: translate plain English into production-grade backtests using pre-approved blocks that enforce accuracy by construction. Like a factory assembly line, you don’t ask workers to resist unarrived parts—you make station B physically unable to start before station A finishes.

## Built-In Discipline: The Three Pillars

Instead of writing a fresh script per strategy, the engine runs on three primitives:

<div class="rules">

**Variable:** Every value is a Variable, raw market data or derived, carrying its own timestamp, recorded history, and dependencies. Prices feed returns, returns feed volatility, and volatility feeds signals. Every number has a paper trail.

**Component:** Components are pre-validated building blocks (assets, forwards, futures, signals, or volatility scales) made of variables that update in a predetermined order. Assets define how risk is measured centrally, while signals and volatility scales layer on top of assets or portfolios.

**Graph:** Assembling an index from validated components makes the calculation form a directed dependency graph. Each node updates its inputs before itself and can only read values available at or before its own timestamp. There is no “tomorrow” on the line.

</div>

*"Correctness lives in the infrastructure, not individual strategy scripts."*

## From Sentence to Code

Once the plumbing and components are trusted, building an index becomes a sentence:

> *Generate a momentum index with SPX and NIFTY. Calculate momentum as an average of 22, 63 and 252-day MA windows. Start the index only when all the MAs are well defined. Then apply a vol target of 10%.*

```python
portfolio = Portfolio([SPX(spx), NIFTY(nifty)])
sleeves = CompositeSignal(
    [MovingAverageMomentumSignal(w) for w in (22, 63, 252)]
)

IndexCalculation(
    portfolio=portfolio,
    signal=VolatilityTargetSignal(target_vol=0.10, base=sleeves),
    start=first_fully_defined_date(portfolio, sleeves),
)
```

*Every block already existed and was tested independently. The model translates the idea; the engine owns the math.*

<div class="terminal">
<p class="reply">I noticed the default warm-up relies on the combined calendar, which could silently drop the 252-day sleeve if SPX and NIFTY start on different dates with real data. I'll pin the start explicitly to the first date where all six MAs (3 windows × 2 assets) are defined.</p>
</div>
<p class="caption">Claude catching the warm-up trap mid-build, from the session.</p>

## The Audit

On synthetic data, this run is a sanity check, not a performance claim:

| Metric | Value |
| --- | --- |
| Strategy | MA Momentum Index (SPX, NIFTY) |
| Period | 2015-12-21 to 2021-12-31 |
| Rebalances | 72 |
| Realised Volatility | 9.65% annualised (vs. 10% target) |

The real test is the prefix check. Weights set at today’s close earn tomorrow’s return. Truncating the history and rerunning must leave every previously published index level unchanged. Otherwise, a node peeked past its cut-off.

## The Trade-off

Constraints buy trust, not omniscience. A genuinely new idea, like a carry strategy, still requires new code. Roughly fifteen lines, though, contained inside one isolated, testable component without touching the rest of the engine. Most of it can be Claude-generated once you supply the formulae. Still, data quality and strategy validation matter—the engine doesn’t solve those for you. It won’t catch restated data, and it can’t stop you from trying a hundred sentences and keeping the luckiest. Cheap backtests make each test honest, not the search.

"A good backtest shouldn’t need a quant to write it, only one to think of it. The sentence is yours; the accuracy belongs to the engine."
