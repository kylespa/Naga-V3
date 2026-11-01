const { Command } = require('@sapphire/framework');

class Balance extends Command {
    constructor(context, options) {
        super(context, {
            ...options, 
            name: 'balance',
            aliases: ['bal', 'wallet'],
            description: 'View your wallet balance',
            detailedDescription: {
                'Command Forms and Arguments': 'n.balance'
            }
        });
    }

    registerApplicationCommands(registry) {
        registry.registerChatInputCommand((builder) =>
        builder
        .setName('balance')
        .setDescription('View your wallet balance')
        )
    };

    async balance(messageOrInteraction) {
        try {
            const member = messageOrInteraction.member;
            const profile = await this.container.models.get('profile').findById(member.id);

            if (!profile || profile.data.economy.wallet === null) {
                return this.container.utils.sendError(messageOrInteraction.channel, `You don't have a wallet! To create one, run **\`${this.container.prefix}register\`**.`)
            };

            let embed = {
                author: { name: `${member.username}'s wallet` },
                color: this.container.utils.getColor('blue'),
                thumbnail: {
                    url: member.avatarURL()
                },
                fields: [
                    { name: 'Wallet', value: `💰 **${profile.data.economy.wallet}** credits` },
                    { name: 'Bank', value: `💰 **${profile.data.economy.bank}** credits` },
                    { name: 'Daily Streak', value: `**${profile.data.economy.streak.current} days** (All time best: **${profile.data.economy.streak.alltime} days**)` }
                ],
            };
            return await messageOrInteraction.channel.send({ embeds: [embed] });
        } catch (err) {
            return this.container.utils.sendError(messageOrInteraction.channel, `An error occurred: \`\`\`${err}\`\`\``);
        }
    }

    async messageRun(message) {
        this.balance(message);
    }

    async chatInputRun(interaction) {
        await interaction.deferReply();
        this.balance(interaction);
    }
};

module.exports = { Balance };