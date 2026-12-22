using Microsoft.EntityFrameworkCore;

namespace ReactSimchaFund.Data;

public class SimchasRepository
{
    private readonly string _connectionString;

    public SimchasRepository(string connectionString)
    {
        _connectionString = connectionString;
    }

    public List<SimchaSummary> GetSimchas()
    {
        using var context = new SimchaFundDataContext(_connectionString);

        var contributions = context.SimchaContributions
            .GroupBy(c => c.SimchaId)
            .Select(g => new
            {
                SimchaId = g.Key,
                Count = g.Count(),
                Total = g.Sum(c => c.Amount)
            })
            .ToList();

        return context.Simchas
            .OrderByDescending(s => s.SimchaDate)
            .ToList()
            .Select(s =>
            {
                var contribution = contributions.FirstOrDefault(c => c.SimchaId == s.Id);
                return new SimchaSummary
                {
                    Id = s.Id,
                    Name = s.Name,
                    SimchaDate = s.SimchaDate,
                    GiftDescription = s.GiftDescription,
                    TotalGiftCost = s.TotalGiftCost,
                    ContributorCount = contribution?.Count ?? 0,
                    TotalContributed = contribution?.Total ?? 0
                };
            })
            .ToList();
    }

    public void AddSimcha(string name, DateTime simchaDate, string giftDescription, decimal totalGiftCost)
    {
        using var context = new SimchaFundDataContext(_connectionString);

        context.Simchas.Add(new Simcha
        {
            Name = name,
            SimchaDate = simchaDate,
            GiftDescription = giftDescription,
            TotalGiftCost = totalGiftCost,
            CreatedAt = DateTime.Now
        });

        context.SaveChanges();
    }

    public SimchaContributionSetup GetContributionSetup(int simchaId)
    {
        using var context = new SimchaFundDataContext(_connectionString);

        var simcha = context.Simchas.FirstOrDefault(s => s.Id == simchaId);
        if (simcha == null)
        {
            return null;
        }

        var balances = GetBalances(context);

        var existingContributions = context.SimchaContributions
            .Where(c => c.SimchaId == simchaId)
            .ToList();

        return new SimchaContributionSetup
        {
            Simcha = new SimchaSummary
            {
                Id = simcha.Id,
                Name = simcha.Name,
                SimchaDate = simcha.SimchaDate,
                GiftDescription = simcha.GiftDescription,
                TotalGiftCost = simcha.TotalGiftCost,
                ContributorCount = existingContributions.Count,
                TotalContributed = existingContributions.Sum(c => c.Amount)
            },
            Contributors = context.Contributors
                .OrderBy(c => c.Name)
                .ToList()
                .Select(c =>
                {
                    var contribution = existingContributions.FirstOrDefault(sc => sc.ContributorId == c.Id);
                    return new ContributorContributionOption
                    {
                        ContributorId = c.Id,
                        Name = c.Name,
                        PhoneNumber = c.PhoneNumber,
                        Balance = balances.FirstOrDefault(b => b.ContributorId == c.Id)?.Balance ?? 0,
                        Selected = contribution != null,
                        Amount = contribution?.Amount ?? 0
                    };
                })
                .ToList()
        };
    }

    public string SaveContributions(int simchaId, List<ContributionInput> contributions)
    {
        using var context = new SimchaFundDataContext(_connectionString);
        using var transaction = context.Database.BeginTransaction(System.Data.IsolationLevel.Serializable);

        var simcha = context.Simchas.FirstOrDefault(s => s.Id == simchaId);
        if (simcha == null)
        {
            return "Simcha not found.";
        }

        var cleanContributions = contributions
            .Where(c => c.Amount > 0)
            .GroupBy(c => c.ContributorId)
            .Select(g => new ContributionInput
            {
                ContributorId = g.Key,
                Amount = g.Sum(c => c.Amount)
            })
            .ToList();

        var previousContributions = context.SimchaContributions
            .Where(c => c.SimchaId == simchaId)
            .ToList();

        context.SimchaContributions.RemoveRange(previousContributions);
        context.SaveChanges();

        var balances = GetBalances(context);

        foreach (var contribution in cleanContributions)
        {
            var balance = balances.FirstOrDefault(b => b.ContributorId == contribution.ContributorId)?.Balance ?? 0;
            if (contribution.Amount > balance)
            {
                return $"A contribution is larger than the available balance.";
            }
        }

        foreach (var contribution in cleanContributions)
        {
            context.SimchaContributions.Add(new SimchaContribution
            {
                SimchaId = simchaId,
                ContributorId = contribution.ContributorId,
                Amount = contribution.Amount,
                ContributionDate = DateTime.Now
            });
        }

        context.SaveChanges();
        transaction.Commit();
        return null;
    }

    public string AddMessageContribution(int simchaId, int contributorId, decimal amount)
    {
        if (amount <= 0 || decimal.Round(amount, 2) != amount)
        {
            return "Contribution amount must be positive with at most two decimal places.";
        }

        using var context = new SimchaFundDataContext(_connectionString);
        using var transaction = context.Database.BeginTransaction(System.Data.IsolationLevel.Serializable);
        if (!context.Simchas.Any(s => s.Id == simchaId) ||
            !context.Contributors.Any(c => c.Id == contributorId))
        {
            return "Simcha or contributor not found.";
        }
        if (context.SimchaContributions.Any(c => c.SimchaId == simchaId && c.ContributorId == contributorId))
        {
            return "A contribution already exists for this contributor and simcha. Use the contribution editor to change it.";
        }

        var deposits = context.Deposits.Where(d => d.ContributorId == contributorId)
            .Sum(d => (decimal?)d.Amount) ?? 0;
        var contributions = context.SimchaContributions.Where(c => c.ContributorId == contributorId)
            .Sum(c => (decimal?)c.Amount) ?? 0;
        if (amount > deposits - contributions)
        {
            return "No contribution recorded. The amount exceeds the available balance.";
        }

        context.SimchaContributions.Add(new SimchaContribution
        {
            SimchaId = simchaId,
            ContributorId = contributorId,
            Amount = amount,
            ContributionDate = DateTime.Now
        });
        context.SaveChanges();
        transaction.Commit();
        return null;
    }

    private List<ContributorBalance> GetBalances(SimchaFundDataContext context)
    {
        var deposits = context.Deposits
            .GroupBy(d => d.ContributorId)
            .Select(g => new { ContributorId = g.Key, TotalDeposits = g.Sum(d => d.Amount) })
            .ToList();

        var contributions = context.SimchaContributions
            .GroupBy(c => c.ContributorId)
            .Select(g => new { ContributorId = g.Key, TotalContributions = g.Sum(c => c.Amount) })
            .ToList();

        return context.Contributors
            .Select(c => c.Id)
            .ToList()
            .Select(id => new ContributorBalance
            {
                ContributorId = id,
                Balance = (deposits.FirstOrDefault(d => d.ContributorId == id)?.TotalDeposits ?? 0)
                    - (contributions.FirstOrDefault(c => c.ContributorId == id)?.TotalContributions ?? 0)
            })
            .ToList();
    }
}
