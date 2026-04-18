import {churn as churnBound, cac as cacBound} from "@/boundaries.ts";

export type SimulationResult = {
    x: number
    y: number
    value?: number
    metadata?: any
}

export function solveCacChurn(
    initial: {balance: number, users: number},
    constants: {price: number, marketingSpends: number},
    target: {month: number}
): SimulationResult[][] {
    const space: SimulationResult[][] = [];
    const cStep = (cacBound.max - cacBound.min) / cacBound.steps
    const chStep = (churnBound.max - churnBound.min) / churnBound.steps

    let c = cacBound.min;
    for (let ci = 0; ci <= cacBound.steps; ci++, c+=cStep) {
        space.push([])
        let ch = churnBound.min
        for (let chi = 0; chi <= churnBound.steps; chi++, ch += chStep) {
            let run = {
                balance: initial.balance,
                users: initial.users,
            }

            let solvable: boolean = true
            for (let iteration = 0; iteration < target.month; iteration++) {
                if (c === 0) {
                    solvable = false
                    space[ci].push({
                        x: ch,
                        y: c,
                        metadata: `drop`,
                        value: undefined
                    })
                    break
                }
                run = {
                    balance: run.balance + run.users*constants.price - run.balance*constants.marketingSpends,
                    users: run.users + (run.balance * constants.marketingSpends / c) - run.users*ch
                }
                if (run.users < 0) run.users = 0;
                if(run.balance < 0) {
                    solvable = false
                    space[ci].push({
                        x: ch,
                        y: c,
                        metadata: `Month: ${iteration}; Balance: ${run.balance}; Users: ${run.users}`,
                        value: undefined
                    })
                    break
                }
            }

            if (solvable) {
                const mrr = run.users*constants.price
                space[ci].push({
                    x: ch,
                    y: c,
                    value: mrr
                })
            }
        }
    }
    return space;
}
