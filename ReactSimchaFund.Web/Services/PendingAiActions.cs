using System.Collections.Concurrent;

namespace ReactSimchaFund.Web.Services;

public sealed record PendingAiAction(int ContributorId, string ContributorName, string Intent,
    decimal Amount, int? SimchaId, string SimchaName, DateTimeOffset ExpiresAt);

// Pending previews are short lived and can be confirmed only once per server instance.
public class PendingAiActions
{
    private readonly ConcurrentDictionary<Guid, PendingAiAction> _actions = new();

    public Guid Create(int contributorId, string contributorName, string intent, decimal amount,
        int? simchaId, string simchaName)
    {
        var now = DateTimeOffset.UtcNow;
        foreach (var entry in _actions)
        {
            if (entry.Value.ExpiresAt <= now) _actions.TryRemove(entry.Key, out _);
        }
        var token = Guid.NewGuid();
        _actions[token] = new(contributorId, contributorName, intent, amount, simchaId, simchaName, now.AddMinutes(10));
        return token;
    }

    public bool TryTake(Guid token, out PendingAiAction action)
    {
        return _actions.TryRemove(token, out action) && action.ExpiresAt > DateTimeOffset.UtcNow;
    }
}
