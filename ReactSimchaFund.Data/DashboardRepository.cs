namespace ReactSimchaFund.Data;

public class DashboardRepository
{
    private readonly string _connectionString;

    public DashboardRepository(string connectionString)
    {
        _connectionString = connectionString;
    }

    public List<DashboardActivity> GetRecentActivity()
    {
        using var context = new SimchaFundDataContext(_connectionString);
        var deposits = (from d in context.Deposits
                        join c in context.Contributors on d.ContributorId equals c.Id
                        orderby d.DepositDate descending, d.Id descending
                        select new DashboardActivity
                        {
                            Date = d.DepositDate, ContributorName = c.Name, ContributorId = c.Id,
                            Description = d.Description, Amount = d.Amount, Type = "deposit"
                        }).Take(8).ToList();
        var contributions = (from s in context.SimchaContributions
                             join c in context.Contributors on s.ContributorId equals c.Id
                             join e in context.Simchas on s.SimchaId equals e.Id
                             orderby s.ContributionDate descending, s.Id descending
                             select new DashboardActivity
                             {
                                 Date = s.ContributionDate, ContributorName = c.Name, ContributorId = c.Id,
                                 Description = e.Name, Amount = -s.Amount, Type = "contribution"
                             }).Take(8).ToList();
        return deposits.Concat(contributions).OrderByDescending(a => a.Date).Take(8).ToList();
    }
}

public class DashboardActivity
{
    public DateTime Date { get; set; }
    public int ContributorId { get; set; }
    public string ContributorName { get; set; }
    public string Description { get; set; }
    public decimal Amount { get; set; }
    public string Type { get; set; }
}
