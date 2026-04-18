import {useMemo, useState} from "react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {SimulationResult, solveCacChurn} from "@/solver.ts";
import {
  GRID_SIZE,
  spends as spendsBound,
  time as timeBound,
  targetMRR as targetMRRBound,
  users as initialUsersBound,
  balance as initialBalanceBound,
  price as priceBound
} from "@/boundaries.ts";
import {heatmap, mapRange} from "@/helpers.ts";

export default function App() {
  const [initialBalance, setInitialBalance] = useState(50000);
  const [initialUsers, setInitialUsers] = useState(0);
  const [price, setPrice] = useState(20);
  const [simMonths, setSimMonths] = useState(12);
  const [targetMRR, setTargetMRR] = useState(5000);
  const [marketingSpends, setMarketingSpends] = useState(0.3);

  const space = useMemo(
      () => solveCacChurn(
          { balance: initialBalance, users: initialUsers },
          { price, marketingSpends },
          { month: simMonths}
      ),
      [initialBalance, initialUsers, price, marketingSpends, simMonths, targetMRR],
  );

  const matrix = useMemo(
    () => {
      // space is [spends => cac => churn] cube
      if (space === null) {
        return null
      }
      return space.reverse()
    },
    [space],
  );

  return (
    <div className="mt-5 min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-3xl px-6 py-5">
        <section>
          <div className="space-y-4">
            {/* ROW - balance, users */}
            <div className="flex gap-12">
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="balance">Initial Budget</Label>
                  <span className="text-sm text-muted-foreground">
                    ${initialBalance}
                  </span>
                </div>
                <Slider
                    id="balance"
                    value={[initialBalance]}
                    onValueChange={([v]) => setInitialBalance(v)}
                    min={initialBalanceBound.min}
                    max={initialBalanceBound.max}
                    step={initialBalanceBound.step}
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="users">Initial Users</Label>
                  <span className="text-sm text-muted-foreground">
                    {initialUsers}
                  </span>
                </div>
                <Slider
                    id="users"
                    value={[initialUsers]}
                    onValueChange={([v]) => setInitialUsers(v)}
                    min={initialUsersBound.min}
                    max={initialUsersBound.max}
                    step={initialUsersBound.step}
                />
              </div>
            </div>

            {/* ROW - price, Marketing */}
            <div className="flex gap-12">
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="price">Monthly Subscription Price</Label>
                  <span className="text-sm text-muted-foreground">
                    ${price}
                  </span>
                </div>
                <Slider
                    id="price"
                    value={[price]}
                    onValueChange={([v]) => setPrice(v)}
                    min={priceBound.min}
                    max={priceBound.max}
                    step={priceBound.step}
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <Label htmlFor="marketingSpends">Marketing Budget Allocation</Label>
                  <span className="text-sm text-muted-foreground">
                  {(marketingSpends*100)}%
                </span>
                </div>
                <Slider
                    id="marketingSpends"
                    value={[marketingSpends]}
                    onValueChange={([v]) => setMarketingSpends(v)}
                    min={0}
                    max={spendsBound.max}
                    step={spendsBound.step}
                />
              </div>
            </div>

            {/* ROW - MRR, Time */}

            <div className="flex">
              <div className="flex flex-1 gap-12">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="mrr">Target MRR</Label>
                    <span className="text-sm text-muted-foreground">
                    ${targetMRR} / month
                  </span>
                  </div>
                  <Slider
                      id="mrr"
                      value={[targetMRR]}
                      onValueChange={([v]) => setTargetMRR(v)}
                      min={targetMRRBound.min}
                      max={targetMRRBound.max}
                      step={targetMRRBound.step}
                  />
                </div>
                <div className="flex-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="time">Simulation Horizon</Label>
                    <span className="text-sm text-muted-foreground">
                    {simMonths} months
                  </span>
                  </div>
                  <Slider
                      id="time"
                      value={[simMonths]}
                      onValueChange={([v]) => setSimMonths(v)}
                      min={timeBound.min}
                      max={timeBound.max}
                      step={1}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex">
            <div className="pt-2 pl-2 [writing-mode:vertical-rl] rotate-180 text-xl">Customer Acquisition Cost →</div>
            <div
              className="grid w-full rounded-none border-2"
              style={{
                gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))`,
              }}
            >
              {matrix === null ? <div>No Data</div> : matrix.map((row: SimulationResult[]) =>
                row.map((res: SimulationResult) => {
                  const x = res.x
                  const y = res.y
                  let mrr = res.value;
                  let t: number = 0;
                  if(mrr !== undefined && !isNaN(mrr)) {
                    t = mapRange(Math.abs(mrr-targetMRR), [0, targetMRR], [1, 0])
                  }

                  return res.metadata !== 'drop' ? (
                    <Tooltip key={`${x}-${y}`}>
                      <TooltipTrigger asChild>
                        <div
                            className="aspect-square"
                            style={{
                              backgroundColor: (mrr !== undefined) ? `${heatmap(t)}` : "rgb(150, 150, 150)",
                            }}
                        >
                        </div>
                      </TooltipTrigger>
                      <TooltipContent className="bg-background" >
                        <div>
                          Churn: {(x*100).toFixed(1)}%<br/>
                          CAC: ${(y).toFixed(1)}<br/>
                          MRR: ${mrr?.toFixed(0)}<br/>
                          {res.metadata ? `Meta: ${res.metadata}` : null}
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  ) : (<div></div>);
                }),
              )}
            </div>
          </div>
          <div className="flex">
            <div className="pt-2 pl-2 [writing-mode:vertical-rl] rotate-180 text-xl">&nbsp;</div>
            <div className="pl-2 pt-2 flex-1 text-xl">Churn Rate →</div>
          </div>
        </section>
        <div className="mt-5 w-full text-center text-muted-foreground">
          By <a className="underline" href="https://cxrtisxl.com" target="_blank">cxrtisxl</a>
          <br/>
          For the curious
        </div>
      </div>
    </div>
  );
}
